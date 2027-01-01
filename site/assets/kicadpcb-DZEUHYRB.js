import{Jt as e,Qt as t,Ut as n,Wt as r,Xt as i,Yt as a,an as o,en as s,qt as c,rn as l,sn as u,tn as d}from"./index-Dxl4aZ_X.js";var f={K:`1`,A:`2`},p=.0254,m=e=>String(+(e*p).toFixed(4)),h=e=>`"`+e.replace(/"/g,`\\"`)+`"`;function g(p){let g=n(p),_=l(p),v=i(p),y=new Map,b=1,x=()=>`00000000-0000-4000-8000-${(b++).toString(16).padStart(12,`0`)}`;for(let e of v){let t=_(e.key);y.has(t)||y.set(t,y.size+1)}let S=[...y.values()].map(e=>` (net ${e} ${h(`Net-`+e)})`).join(`
`),C=e=>y.get(_(e))??0,w=p.parts.filter(t=>e(t)&&t.views.pcb).map(e=>{let t=e.views.pcb,n=c(e),r=((t.rot??0)%360+360)%360,i=Object.entries(n.pads).map(([r,i],a)=>`  (pad ${h(f[r]??String(r.endsWith(`b`)?Object.keys(n.pads).indexOf(r.slice(0,-1))+1:a+1))} thru_hole circle (at ${m(t.flip?-i[0]:i[0])} ${m(i[1])}) (size ${m(n.d??60)} ${m(n.d??60)}) (drill ${m(n.drill??32)}) (layers "*.Cu" "*.Mask") (thermal_bridge_angle 90) (net ${C(e.id+`.`+r)} ${h(`Net-`+C(e.id+`.`+r))}) (uuid ${h(x())}))`).join(`
`),a=d(p,e).map(([e,n])=>`  (fp_line (start ${m(t.flip?-e[0]:e[0])} ${m(e[1])}) (end ${m(t.flip?-n[0]:n[0])} ${m(n[1])}) (stroke (width ${m(8)}) (type default)) (layer "${t.flip?`B`:`F`}.SilkS") (uuid ${h(x())}))`).join(`
`);return` (footprint ${h(`EM:`+e.type)} (layer "${t.flip?`B`:`F`}.Cu") (uuid ${h(x())}) (at ${m(t.at[0])} ${m(t.at[1])} ${(360-r)%360})
  (property "Reference" ${h(e.label)} (at 0 ${e.type===`dip8`?-5.5:-4} 0) (layer "${t.flip?`B`:`F`}.SilkS") (uuid ${h(x())}) (effects (font (size 1 1) (thickness 0.15))${t.flip?` (justify mirror)`:``}))
  (property "Value" ${h(Object.values(e.props)[0]??e.type)} (at 0 4 0) (layer "${t.flip?`B`:`F`}.Fab") (uuid ${h(x())}) (effects (font (size 1 1) (thickness 0.15))${t.flip?` (justify mirror)`:``}))
${i}
${a}
 )`}).join(`
`),T=o(p).flatMap(e=>e.points.slice(1).map((t,n)=>{let r=e.points[n],i=v.find(e=>Math.hypot(e.x-r[0],e.y-r[1])<=e.d/2);return` (segment (start ${m(r[0])} ${m(r[1])}) (end ${m(t[0])} ${m(t[1])}) (width ${m(e.width??16)}) (layer ${e.layer===`B`?`"B.Cu"`:`"F.Cu"`}) (net ${i?C(i.key):0}) (uuid ${h(x())}))`})).join(`
`),E=r(p),D=u(p).map(e=>{let t=v.find(t=>E.comp(t.key)===E.comp(`v${e.id}`));return` (via (at ${m(e.x)} ${m(e.y)}) (size ${m(32)}) (drill ${m(16)}) (layers "F.Cu" "B.Cu") (net ${t?C(t.key):0}) (uuid ${h(x())}))`}).join(`
`),O=s(p),k=O?v.find(e=>_(e.key)===O):void 0,A=k?t(g).map(e=>` (zone (net ${C(k.key)}) (net_name ${h(`Net-`+C(k.key))}) (layer "${e}.Cu") (uuid ${h(x())}) (hatch edge 0.5) (connect_pads (clearance ${m(8)})) (min_thickness 0.2) (filled_areas_thickness no) (fill yes (thermal_gap ${m(10)}) (thermal_bridge_width ${m(20)})) (polygon (pts (xy ${m(20)} ${m(20)}) (xy ${m(g.w-20)} ${m(20)}) (xy ${m(g.w-20)} ${m(g.h-20)}) (xy ${m(20)} ${m(g.h-20)}))))`).join(`
`):``,j=`(gr_rect (start 0 0) (end ${m(g.w)} ${m(g.h)}) (stroke (width 0.1) (type default)) (fill none) (layer "Edge.Cuts") (uuid ${h(x())}))`;return`(kicad_pcb (version 20240108) (generator "electron_mouvement") (generator_version "0.1")
 (general (thickness 1.6) (legacy_teardrops no))
 (paper "A4")
 (layers (0 "F.Cu" signal) (31 "B.Cu" signal) (32 "B.Adhes" user "B.Adhesive") (33 "F.Adhes" user "F.Adhesive") (36 "B.SilkS" user "B.Silkscreen") (37 "F.SilkS" user "F.Silkscreen") (38 "B.Mask" user) (39 "F.Mask" user) (44 "Edge.Cuts" user) (46 "B.CrtYd" user "B.Courtyard") (47 "F.CrtYd" user "F.Courtyard") (48 "B.Fab" user) (49 "F.Fab" user))
 (setup (pad_to_mask_clearance 0) (pcbplotparams (layerselection 0x00010fc_ffffffff) (outputdirectory "")))
 (net 0 "")
${S}
${w}
${a(g).map((e,t)=>` (footprint "MountingHole:MountingHole_3.2mm_M3" (layer "F.Cu") (uuid "${x()}") (at ${m(e.x)} ${m(e.y)})
  (property "Reference" "H${t+1}" (at 0 -4 0) (layer "F.SilkS") (uuid "${x()}") (effects (font (size 1 1) (thickness 0.15))))
  (pad "" np_thru_hole circle (at 0 0) (size ${m(e.d)} ${m(e.d)}) (drill ${m(e.d)}) (layers "*.Cu" "*.Mask"))
 )`).join(`
`)}
${T}
${D}
${A}
 ${j}
)
`}export{g as exportKicadPcb};