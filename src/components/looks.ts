// One look per name for the whole video (matches character-sheet.png).
export type Look = {
  skin: string; hair?: string; hairStyle?: 'cap' | 'bun' | 'long' | 'ponytail' | 'white' | 'none';
  headwear?: 'pagdi' | 'topi' | 'dadiwrap' | 'beret' | 'none'; headColor?: string; headColor2?: string;
  glasses?: boolean; moustache?: string; whiteMoustache?: boolean; bindi?: boolean; sindoor?: boolean; wrinkles?: boolean;
  top: string; topStyle: 'kurta' | 'shirt' | 'vest' | 'hoodie' | 'saree' | 'coat' | 'blouse';
  topAccent?: string; sleeve: string;
  bottom: 'pants' | 'dhoti' | 'saree' | 'lungi' | 'skirt'; bottomColor: string; hem?: string;
  gamchha?: boolean; sash?: string; tie?: string; lanyard?: boolean; steth?: boolean; earrings?: boolean;
  scale?: number;
};
export const LOOKS: Record<string, Look> = {
  tauji:   {skin: '#A8683F', hair: '#1E1613', hairStyle: 'none', headwear: 'pagdi', headColor: '#8A3040', moustache: '#2A1A14', top: '#7BA6A3', topStyle: 'kurta', sleeve: '#7BA6A3', bottom: 'dhoti', bottomColor: '#F2EDE0'},
  beta:    {skin: '#D9A06C', hair: '#1E1613', hairStyle: 'cap', top: '#E8E0CC', topStyle: 'vest', sleeve: '#E8E0CC', bottom: 'pants', bottomColor: '#2A2440'},
  baba:    {skin: '#C98B5A', hair: '#3A2E2A', hairStyle: 'cap', moustache: '#2A1A14', top: '#E8E0CC', topStyle: 'kurta', sleeve: '#E8E0CC', bottom: 'dhoti', bottomColor: '#F2EDE0', gamchha: true},
  maa:     {skin: '#C98B5A', hair: '#1E1613', hairStyle: 'bun', sindoor: true, top: '#C4547A', topStyle: 'saree', topAccent: '#7A2848', sleeve: '#7A2848', bottom: 'saree', bottomColor: '#C4547A', hem: '#F0B642', sash: '#F0B642'},
  dadi:    {skin: '#C99865', hair: '#E8E8EE', hairStyle: 'white', headwear: 'dadiwrap', headColor: '#D9A03C', headColor2: '#F2F2F5', glasses: true, wrinkles: true, top: '#9AA0B8', topStyle: 'saree', topAccent: '#9AA0B8', sleeve: '#9AA0B8', bottom: 'saree', bottomColor: '#E8E2D2', hem: '#C98A22', sash: '#C98A22'},
  techie:  {skin: '#C98B5A', hair: '#1E1613', hairStyle: 'cap', top: '#5B8FD6', topStyle: 'shirt', sleeve: '#5B8FD6', bottom: 'pants', bottomColor: '#2A2440', lanyard: true},
  doctor:  {skin: '#C98B5A', hair: '#1E1613', hairStyle: 'cap', glasses: true, top: '#F8F8F8', topStyle: 'coat', topAccent: '#3FA7C7', sleeve: '#F8F8F8', bottom: 'pants', bottomColor: '#2A2440', steth: true},
  dukandar:{skin: '#C98B5A', hair: '#D5D8DE', hairStyle: 'white', glasses: true, wrinkles: true, whiteMoustache: true, top: '#6B7F4A', topStyle: 'vest', topAccent: '#EFEADA', sleeve: '#EFEADA', bottom: 'pants', bottomColor: '#F4F0E4'},
  you:     {skin: '#C98B5A', hair: '#1E1613', hairStyle: 'cap', glasses: true, top: '#2FA19C', topStyle: 'hoodie', sleeve: '#2FA19C', bottom: 'pants', bottomColor: '#2A2440'},
  bahu:    {skin: '#D9A06C', hair: '#1E1613', hairStyle: 'long', bindi: true, earrings: true, top: '#3F9488', topStyle: 'blouse', sleeve: '#3F9488', bottom: 'pants', bottomColor: '#F2EDE0'},
  beti:    {skin: '#E8B98A', hair: '#1E1613', hairStyle: 'ponytail', bindi: true, top: '#E8798F', topStyle: 'blouse', sleeve: '#E8798F', bottom: 'pants', bottomColor: '#F2EDE0'},
  mazdoor: {skin: '#A8683F', hair: '#1E1613', hairStyle: 'cap', moustache: '#2A1A14', top: '#9AA0B8', topStyle: 'vest', sleeve: '#9AA0B8', bottom: 'lungi', bottomColor: '#4A5C94', gamchha: true},
  kid:     {skin: '#D9A06C', hair: '#1E1613', hairStyle: 'cap', top: '#F8F8F8', topStyle: 'shirt', tie: '#D83A3A', sleeve: '#F8F8F8', bottom: 'skirt', bottomColor: '#2A3F85', scale: 0.62},
};
