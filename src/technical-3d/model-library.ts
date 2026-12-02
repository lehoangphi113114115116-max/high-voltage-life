import {AviationMarker} from './models/AviationMarker';

export const equipmentModels = {
  'aviation-marker': {
    component: AviationMarker,
    reference: 'https://flightlight.com/app/uploads/2024/04/Aerial-Marker-Balls-for-Power-Lines-Model-JX.pdf#page=1',
    scope: 'JX-inspired shape and split construction only. Not a product specification or 500 kV installation approval.',
  },
} as const;
