import { withAlpha } from '../../../utils/colorUtils';

export function getSubscriptionNameChipSx(theme, disabled = false) {
  const palette = theme.vars?.palette || theme.palette;

  return [
    {
      color: disabled ? palette.error.dark : palette.primary.dark,
      bgcolor: withAlpha(disabled ? palette.error.main : palette.primary.main, 0.1),
      border: '1px solid',
      borderColor: withAlpha(disabled ? palette.error.main : palette.primary.main, 0.32),
      fontWeight: 600,
      '& .MuiChip-label': {
        color: 'inherit'
      }
    },
    theme.applyStyles('dark', {
      color: disabled ? palette.error.light : palette.primary.light,
      bgcolor: withAlpha(disabled ? palette.error.main : palette.primary.main, 0.18),
      borderColor: withAlpha(disabled ? palette.error.main : palette.primary.main, 0.48)
    })
  ];
}
