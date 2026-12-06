/**
 * The Christmas theme switch. Set NATAL to false (in January, say) and every Christmas element
 * goes away: the hats on the 2D and 3D star, the WORK colours, the lights, the pines, the candy
 * canes, Santa's sleigh and the snow. The files stay, ready for next year.
 */
export const NATAL = true

// the snow is CSS only: it hangs on this class (see styles/natal.css)
if (NATAL && typeof document !== 'undefined') document.documentElement.classList.add('natal')
