'use strict';
/** Customer orders & repairs (job cards) and karigars. */
const models = require('../models');
const { Op } = require('sequelize');
const { Logger } = require('../utils');
const { round2 } = require('../utils/billing');
const { nextNumber } = require('./returnsController');
const { userIdOf, fail, done } = require('./stockOpsController');

const STATUSES = ['Received', 'With Karigar', 'Ready', 'Delivered', 'Cancelled'];
// Which status may follow which
const NEXT = {
  Received: ['With Karigar', 'Ready', 'Cancelled'],
  'With Karigar': ['Ready', 'Received', 'Cancelled'],
  Ready: ['Delivered', 'With Karigar', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};
const EDITABLE = [
  'description', 'design_ref', 'purity', 'category_id', 'approx_weight', 'customer_metal_weight',
  'estimated_amount', 'advance_amount', 'advance_mode', 'due_date', 'notes', 'karigar_id',
];

const pick = (body) => {
  const out = {};
  EDITABLE.forEach((k) => {
    if (body[k] === undefined) return;
    out[k] = body[k] === '' ? null : body[k];
  });
  ['approx_weight', 'customer_metal_weight', 'estimated_amount', 'advance_amount'].forEach((k) => {
    if (k in out) out[k] = round2(out[k]);
  });
  return out;
};

const include = [
  { model: models.Customer, attributes: ['customer_id', 'name', 'phone'] },
  { model: models.Karigar, attributes: ['karigar_id', 'name', 'phone'] },
  { model: models.Category, attributes: ['category_id', 'category_name'] },
];

/** GET /jobs?type=Order&status=Ready&q=text */
const listJobs = async (req, res) => {
  try {
    const where = {};
    if (req.query.type) where.job_type = req.query.type;
    if (req.query.status === 'open') where.status = { [Op.in]: ['Received', 'With Karigar', 'Ready'] };
    else if (req.query.status) where.status = req.query.status;
    if (req.query.karigar_id) where.karigar_id = req.query.karigar_id;
    const rows = await models.JobCard.findAll({ where, include, order: [['job_id', 'DESC']], limit: 1000 });
    return done(res, rows);
  } catch (error) {
    Logger.error(`listJobs: ${error.message}`);
    return fail(res, 500, 'Could not load orders and repairs');
  }
};

/** POST /jobs */
const createJob = async (req, res) => {
  const b = req.body || {};
  if (!['Order', 'Repair'].includes(b.job_type)) return fail(res, 400, 'Choose Order or Repair');
  if (!b.customer_id || !b.store_id) return fail(res, 400, 'Choose the customer');
  if (!b.description || !String(b.description).trim()) return fail(res, 400, 'Describe the order / repair');
  const transaction = await models.sequelize.transaction();
  try {
    const job = await models.JobCard.create({
      ...pick(b),
      job_type: b.job_type,
      store_id: b.store_id,
      customer_id: b.customer_id,
      job_number: await nextNumber(models.JobCard, 'job_id', 'job_number', b.job_type === 'Order' ? 'ORD' : 'REP', transaction),
      status: 'Received',
      history: [{ at: new Date(), status: 'Received', by: userIdOf(req), note: 'Taken in' }],
      created_by: userIdOf(req),
    }, { transaction });
    await transaction.commit();
    return done(res, await models.JobCard.findByPk(job.job_id, { include }), `${job.job_number} created`);
  } catch (error) {
    await transaction.rollback();
    Logger.error(`createJob: ${error.message}`);
    return fail(res, 500, 'Could not save');
  }
};

/** PUT /jobs/:id — edit details while the job is open */
const updateJob = async (req, res) => {
  try {
    const job = await models.JobCard.findByPk(req.params.id);
    if (!job) return fail(res, 404, 'Not found');
    if (['Delivered', 'Cancelled'].includes(job.status)) return fail(res, 400, `This job is ${job.status.toLowerCase()}`);
    await job.update({ ...pick(req.body || {}), updated_at: new Date() });
    return done(res, await models.JobCard.findByPk(job.job_id, { include }), 'Saved');
  } catch (error) {
    Logger.error(`updateJob: ${error.message}`);
    return fail(res, 500, 'Could not save');
  }
};

/**
 * POST /jobs/:id/status  body: { status, note, karigar_id, issued_weight, received_weight, labour_charge, final_amount }
 * Moves the job along: Received -> With Karigar (gold issued) -> Ready (gold received back) -> Delivered.
 */
const moveJob = async (req, res) => {
  try {
    const b = req.body || {};
    const job = await models.JobCard.findByPk(req.params.id);
    if (!job) return fail(res, 404, 'Not found');
    if (!STATUSES.includes(b.status)) return fail(res, 400, 'Unknown status');
    if (!NEXT[job.status].includes(b.status)) return fail(res, 400, `Cannot move from ${job.status} to ${b.status}`);

    const patch = { status: b.status, updated_at: new Date() };
    if (b.status === 'With Karigar') {
      const karigarId = b.karigar_id || job.karigar_id;
      if (!karigarId) return fail(res, 400, 'Choose the karigar');
      patch.karigar_id = karigarId;
      if (b.issued_weight !== undefined) patch.issued_weight = Math.round((parseFloat(b.issued_weight) || 0) * 1000) / 1000;
    }
    if (b.status === 'Ready') {
      if (b.received_weight !== undefined) patch.received_weight = Math.round((parseFloat(b.received_weight) || 0) * 1000) / 1000;
      if (b.labour_charge !== undefined) patch.labour_charge = round2(b.labour_charge);
    }
    if (b.status === 'Delivered') {
      patch.delivered_at = new Date();
      if (b.final_amount !== undefined) patch.final_amount = round2(b.final_amount);
    }
    patch.history = [...(job.history || []), { at: new Date(), status: b.status, by: userIdOf(req), note: b.note || null }];
    await job.update(patch);
    return done(res, await models.JobCard.findByPk(job.job_id, { include }), `${job.job_number}: ${b.status}`);
  } catch (error) {
    Logger.error(`moveJob: ${error.message}`);
    return fail(res, 500, 'Could not update the status');
  }
};

// ---------------------------------------------------------------- karigars

/** GET /jobs/karigars — with open jobs and gold balance (issued − received on unfinished work) */
const listKarigars = async (req, res) => {
  try {
    const karigars = await models.Karigar.findAll({ order: [['name', 'ASC']] });
    const stats = await models.sequelize.query(`
      SELECT karigar_id,
        SUM(CASE WHEN status = 'With Karigar' THEN 1 ELSE 0 END) open_jobs,
        SUM(CASE WHEN status = 'With Karigar' THEN issued_weight ELSE 0 END) gold_with_karigar,
        SUM(CASE WHEN status IN ('Ready','Delivered') THEN issued_weight - received_weight ELSE 0 END) wastage,
        SUM(CASE WHEN status IN ('Ready','Delivered') THEN labour_charge ELSE 0 END) labour,
        COUNT(*) total_jobs
      FROM job_cards WHERE karigar_id IS NOT NULL GROUP BY karigar_id`, { type: models.sequelize.QueryTypes.SELECT });
    const byId = new Map(stats.map((s) => [s.karigar_id, s]));
    return done(res, karigars.map((k) => {
      const s = byId.get(k.karigar_id) || {};
      return {
        ...k.toJSON(),
        open_jobs: Number(s.open_jobs || 0),
        total_jobs: Number(s.total_jobs || 0),
        gold_with_karigar: Math.round((parseFloat(s.gold_with_karigar) || 0) * 1000) / 1000,
        wastage: Math.round((parseFloat(s.wastage) || 0) * 1000) / 1000,
        labour: round2(s.labour),
      };
    }));
  } catch (error) {
    Logger.error(`listKarigars: ${error.message}`);
    return fail(res, 500, 'Could not load karigars');
  }
};

/** POST /jobs/karigars, PUT /jobs/karigars/:id */
const saveKarigar = async (req, res) => {
  try {
    const b = req.body || {};
    if (!b.name || !String(b.name).trim()) return fail(res, 400, 'Name is required');
    const fields = {
      name: String(b.name).trim().slice(0, 100),
      phone: b.phone || null,
      specialty: b.specialty || null,
      address: b.address || null,
      is_active: b.is_active === undefined ? true : !!b.is_active,
      updated_at: new Date(),
    };
    if (req.params.id) {
      const k = await models.Karigar.findByPk(req.params.id);
      if (!k) return fail(res, 404, 'Not found');
      await k.update(fields);
      return done(res, k, 'Karigar saved');
    }
    const k = await models.Karigar.create(fields);
    return done(res, k, 'Karigar added');
  } catch (error) {
    Logger.error(`saveKarigar: ${error.message}`);
    return fail(res, 500, 'Could not save the karigar');
  }
};

module.exports = { listJobs, createJob, updateJob, moveJob, listKarigars, saveKarigar };
