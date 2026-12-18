'use strict';
/**
 * Per-piece tags on bills. A sale line may carry piece_id (the scanned tag).
 * claimPieces marks those pieces Sold; releasePieces puts a bill's pieces back in stock.
 */
const models = require('../models');

async function claimPieces(items, saleId, transaction) {
  const ids = items.map((i) => parseInt(i.piece_id, 10)).filter(Boolean);
  if (!ids.length) return;
  if (new Set(ids).size !== ids.length) {
    const err = new Error('The same tag is on two lines');
    err.statusCode = 400;
    throw err;
  }
  const pieces = await models.ProductPiece.findAll({ where: { piece_id: ids }, transaction, lock: transaction.LOCK.UPDATE });
  const byId = new Map(pieces.map((p) => [p.piece_id, p]));
  for (const item of items) {
    if (!item.piece_id) continue;
    const piece = byId.get(parseInt(item.piece_id, 10));
    const bad = (msg) => { const e = new Error(msg); e.statusCode = 400; return e; };
    if (!piece) throw bad('A scanned tag was not found');
    if (String(piece.product_id) !== String(item.product_id)) throw bad(`Tag ${piece.tag_code} belongs to a different product`);
    if (piece.status !== 'In Stock' && piece.sale_id !== saleId) throw bad(`Tag ${piece.tag_code} is already ${piece.status.toLowerCase()}`);
    if ((parseInt(item.quantity, 10) || 1) !== 1) throw bad(`A tagged piece (${piece.tag_code}) is one piece — set quantity to 1`);
    await piece.update({ status: 'Sold', sale_id: saleId, updated_at: new Date() }, { transaction });
  }
}

/** Put pieces of a bill back in stock: all of them, or only the given piece ids. */
async function releasePieces(saleId, transaction, pieceIds = null) {
  const where = { sale_id: saleId, status: 'Sold' };
  if (pieceIds) {
    if (!pieceIds.length) return;
    where.piece_id = pieceIds;
  }
  await models.ProductPiece.update({ status: 'In Stock', sale_id: null, updated_at: new Date() }, { where, transaction });
}

module.exports = { claimPieces, releasePieces };
