/* Icon cho bộ GUI mây hồng tai thỏ. Ghi đè các icon cũ cùng tên trong art-src.js.
   Khung mây, tai thỏ, huy hiệu cấp độ, nút sao... là file .svg trong assets/gui, sửa thẳng ở đó. */
{
  const K = BO.kit, { P } = BO.pen, CREAM = '#FFFBF2', INK = BO.INK;
  const cog = 'M20 4V36M4 20H36M8.700 8.700L31.300 31.300M31.300 8.700L8.700 31.300';
  Object.assign(BO.ART, {
    i_quest: [40, 40, `<rect x="6" y="7" width="28" height="30" rx="6" fill="${CREAM}"/><rect x="13" y="3" width="14" height="8" rx="3.500" fill="${P('rose')}"/><path d="M12 20L15 23L20 17M24 21H28M12 30H28"/>`],
    i_gear: [40, 40, `<path d="${cog}" stroke-width="10"/><circle cx="20" cy="20" r="12.500" fill="${P('rose')}" stroke-width="5"/><path d="${cog}" stroke="#F7A3AE" stroke-width="5"/><circle cx="20" cy="20" r="11.500" fill="${P('rose')}" stroke="none"/><circle cx="20" cy="20" r="5" fill="${CREAM}"/>`],
    i_plus: [40, 40, '<path d="M20 9V31M9 20H31" stroke-width="13"/><path d="M20 9V31M9 20H31" stroke="#fff" stroke-width="7.500"/>'],
    i_sound: [40, 40, `<path d="M5 15H11L21 7V33L11 25H5Z" fill="${P('rose')}"/><path d="M27 14Q31 20 27 26M32 9Q39 20 32 31"/>`],
    i_bell: [40, 40, `<path d="M15 32A5 5 0 0 0 25 32Z" fill="${P('gold')}"/><path d="M20 8C29 8 31 15 31 21C31 26 33 28 35 30Q35 32 33 32H7Q5 32 5 30C7 28 9 26 9 21C9 15 11 8 20 8Z" fill="${P('rose')}"/><path d="M14 20Q14 14 18 13" stroke="#FFE3E6" stroke-width="3"/>${K.bow(20, 7, .3, 'red')}`],
    i_tape: [56, 40, `<rect x="3" y="4" width="50" height="33" rx="6" fill="${P('rose')}"/><rect x="9" y="9" width="38" height="17" rx="4" fill="${CREAM}"/><circle cx="20" cy="17.500" r="4.500" fill="${P('pink')}"/><circle cx="36" cy="17.500" r="4.500" fill="${P('pink')}"/><path d="M25 17.500H31M15 37L18 31H38L41 37"/>`],
  });
}
