'use strict';
/** Admin-only tools: audit trail viewer and database backup download. */
const { Op } = require('sequelize');
const models = require('../models');
const { Logger } = require('../utils');
const { writeBackup } = require('../utils/backup');
const { fail, done } = require('./stockOpsController');

const adminOnly = (req, res, next) => {
  if (req.user && (req.user.isAdmin || req.user.type === 'Admin')) return next();
  return fail(res, 403, 'Only an administrator can open this');
};

/** GET /audit?from=YYYY-MM-DD&to=YYYY-MM-DD&user_id=&entity=&q=&limit= */
const listAudit = async (req, res) => {
  try {
    const { from, to, user_id, entity, q } = req.query;
    const where = {};
    const day = /^\d{4}-\d{2}-\d{2}$/;
    if (day.test(from || '') || day.test(to || '')) {
      where.created_at = {};
      if (day.test(from || '')) where.created_at[Op.gte] = new Date(`${from}T00:00:00`);
      if (day.test(to || '')) where.created_at[Op.lte] = new Date(`${to}T23:59:59.999`);
    }
    if (user_id) where.user_id = user_id;
    if (entity) where.entity = entity;
    if (q) {
      const like = { [Op.like]: `%${String(q).slice(0, 60)}%` };
      where[Op.or] = [{ path: like }, { details: like }, { user_name: like }];
    }
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 500, 1), 2000);
    const rows = await models.AuditLog.findAll({ where, order: [['log_id', 'DESC']], limit });
    const entities = await models.AuditLog.findAll({ attributes: [[models.sequelize.fn('DISTINCT', models.sequelize.col('entity')), 'entity']], raw: true });
    return done(res, { rows, entities: entities.map((e) => e.entity).filter(Boolean).sort() });
  } catch (error) {
    Logger.error(`listAudit: ${error.message}`);
    return fail(res, 500, 'Could not load the audit log');
  }
};

/** GET /backup?audit=1 — downloads the whole database as .json.gz */
const downloadBackup = async (req, res) => {
  const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
  res.setHeader('Content-Type', 'application/gzip');
  res.setHeader('Content-Disposition', `attachment; filename="backup-${stamp}.json.gz"`);
  res.setHeader('Cache-Control', 'no-store');
  try {
    await writeBackup(res, { includeAudit: req.query.audit === '1' });
  } catch (error) {
    Logger.error(`downloadBackup: ${error.message}`);
    if (!res.headersSent) return fail(res, 500, 'Backup failed');
    res.destroy(error);
  }
  return undefined;
};

module.exports = { adminOnly, listAudit, downloadBackup };
