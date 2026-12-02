import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {writeFileSync} from 'fs';
import {Character} from '../src/components/Character';
import {Background} from '../src/components/Background';
import {PropView} from '../src/components/Props';
const W = 1920, H = 1080;
const svg = (kids: React.ReactNode) => renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>{kids}</svg>);
const bg = (loc: any, mode?: any) => { const L = renderToStaticMarkup(<Background loc={loc} mode={mode} f={30} pan={0} />); return L; };
// characters sheet
const who = ['tauji','beta','baba','maa','dadi','techie','doctor','dukandar','you','bahu','mazdoor','beti'];
const exprs: any[] = ['neutral','happy','tender','worried','sad','cry','angry','shock','smug'];
writeFileSync('/tmp/sheet.svg', svg(<g><rect width={W} height={H} fill="#F8F2E4"/>{who.map((w,i)=><Character key={w} who={w} x={90+i*155} y={470} scale={0.95} gf={0} lf={0} expr={exprs[i%9]} pose={(['idle','point','wave','shock','cheer','think','hold','shrug','namaste','facehands','hips','bless'] as any)[i]} />)}
 {who.slice(0,9).map((w,i)=><Character key={'b'+w} who={w==='tauji'?'tauji':w} x={110+i*205} y={1060} scale={0.62} gf={0} lf={0} expr={exprs[i]} pose="idle" />)}</g>));
const scene = (name: string, loc: any, mode: any, kids: React.ReactNode) => {
  const inner = renderToStaticMarkup(<g>{kids}</g>);
  const b = renderToStaticMarkup(<Background loc={loc} mode={mode} f={30} pan={0} />);
  // Background is html divs with nested svgs; extract the svgs and place inside
  const svgs = [...b.matchAll(/<svg[\s\S]*?<\/svg>/g)].map((m) => m[0].replace(/style="[^"]*"/, 'x="-140" y="0"').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')).join('');
  writeFileSync(`/tmp/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#000"/>${svgs.replace(/<svg /g, '<svg ')}${inner}</svg>`);
};
scene('s_gali', 'gali', 'day', <g><Character who="tauji" x={1250} scale={1.7} y={960} gf={0} lf={0} expr="smug" pose="hips" flip /><PropView spec={{p:'scooter',x:640,y:930,s:1.2}} f={0}/></g>);
scene('s_night', 'gali', 'night', <g><Character who="beta" x={700} gf={0} lf={0} expr="worried" /><PropView spec={{p:'scooter',x:1500,y:930,s:1.3}} f={0}/></g>);
scene('s_room', 'room', 'night', <g><Character who="tauji" x={1330} sit y={900} scale={1.6} gf={0} lf={0} /><PropView spec={{p:'flask',x:1020,y:910,s:1.4}} f={0}/></g>);
scene('s_hosp', 'hosp_in', 'night', <g><Character who="doctor" x={640} pose="hold" gf={0} lf={0}/><Character who="beta" x={1300} expr="worried" flip gf={0} lf={0}/></g>);
scene('s_steps', 'steps', 'dawn', <g><Character who="tauji" x={1000} sit pose="hold" scale={1.7} y={930} gf={0} lf={0} expr="tender"/><PropView spec={{p:'scooter',x:1500,y:930,s:1.2}} f={0}/></g>);
scene('s_plot', 'plot', 'eve', <g><Character who="you" x={640} pose="cheer" expr="happy" gf={0} lf={0}/><Character who="beta" x={1000} pose="hips" expr="happy" gf={0} lf={0}/><Character who="techie" x={1360} pose="wave" expr="happy" gf={0} lf={0}/></g>);
scene('s_signal', 'signal', 'day', <g/>);
scene('s_market', 'market', 'night', <g><Character who="dukandar" x={1340} flip gf={0} lf={0}/><Character who="beta" x={560} expr="sad" gf={0} lf={0}/></g>);
scene('s_cu', 'steps', 'dawn', <g><Character who="tauji" x={960} y={1560} scale={3} expr="tender" flip gf={0} lf={0}/></g>);
scene('s_props', 'dark', 'night', <g><PropView spec={{p:'watch',x:300,y:520,s:1}} f={0}/><PropView spec={{p:'phone',x:700,y:520,s:0.8,a:{screen:'sms',text:'किस्त',text2:'ईएमआई'}}} f={0}/><PropView spec={{p:'bag',x:1050,y:700,s:1.2}} f={0}/><PropView spec={{p:'glass',x:1300,y:700,s:1.5}} f={0}/><PropView spec={{p:'receipt',x:1650,y:520,s:0.9}} f={0}/><PropView spec={{p:'passbook',x:300,y:900,s:0.5}} f={0}/><PropView spec={{p:'chappal',x:800,y:1000,s:1}} f={0}/><PropView spec={{p:'counter',x:1300,y:1050,s:0.7}} f={0}/></g>);
