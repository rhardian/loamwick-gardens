// Renders the compact Seasonal Village Orders checklist card inside the right HUD column.

import { ORDERS_PANEL } from '../sim/layout.js';
import { getOrderSummary } from '../sim/villageOrders.js';
import { roundRectPath } from './drawSky.js';
import { PALETTE } from './palette.js';
import { drawHerbariumCard } from './parchmentFrame.js';

export function drawVillageOrdersCard(ctx, state) {
  const { x, y, w, h } = ORDERS_PANEL;
  const { done, total, list } = getOrderSummary(state);

  drawHerbariumCard(ctx, x, y, w, h, 11);

  // Compact lilac-terracotta header ribbon
  ctx.fillStyle = PALETTE.lilacDark;
  roundRectPath(ctx, x + 3, y + 3, w - 6, 23, 8);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText('SEASON ORDERS', x + 12, y + 19);

  ctx.textAlign = 'right';
  ctx.fillStyle = done === total && total > 0 ? PALETTE.goldLight : '#e6dcf5';
  ctx.fillText(`${done}/${total} DONE`, x + w - 12, y + 19);

  // 3 crisp one-line checkbox rows
  for (let i = 0; i < Math.min(3, list.length); i++) {
    const order = list[i];
    const ry = y + 32 + i * 21;

    // Checkbox square
    ctx.fillStyle = order.completed ? PALETTE.sageDark : '#fffaf0';
    ctx.strokeStyle = order.completed ? PALETTE.sageDark : PALETTE.inkSoft;
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, x + 11, ry, 13, 13, 3);
    ctx.fill();
    ctx.stroke();

    if (order.completed) {
      ctx.strokeStyle = '#fffaf0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 14, ry + 7);
      ctx.lineTo(x + 17, ry + 10);
      ctx.lineTo(x + 22, ry + 4);
      ctx.stroke();
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = order.completed ? PALETTE.sageDark : PALETTE.ink;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText(order.label, x + 29, ry + 10);

    ctx.textAlign = 'right';
    ctx.fillStyle = order.completed ? PALETTE.sageDark : PALETTE.terracottaDark;
    ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
    ctx.fillText(
      order.completed ? `+${order.coins}g` : `${order.progress}/${order.target}`,
      x + w - 11,
      ry + 10,
    );
  }
}
