import{ln as e,vn as t}from"./index-Ch4wHkxO.js";var n=`#define LED 2
#define LED2 4

void setup() {
  pinMode(LED, OUTPUT);
  pinMode(LED2, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  digitalWrite(LED2, LOW);
  delay(500);
  digitalWrite(LED, LOW);
  digitalWrite(LED2, HIGH);
  delay(500);
}
`;function r(){let r=[[`esp32`,`ESP1`,{code:n},0,500],[`resistor`,`R1`,{resistance:`1k`},700,900],[`led`,`LED1`,{color:`Red`},1200,900],[`resistor`,`R2`,{resistance:`470`},700,600],[`led`,`LED2`,{color:`Red`},1200,600]].map(([e,t,n,r,i],a)=>({id:a+1,type:e,label:t,props:n,views:{schematic:{at:[r,i],rot:0}}})),i=[[`ESP1.D2`,`R1.1`],[`R1.2`,`LED1.A`],[`ESP1.D4`,`R2.1`,[400,800],[400,600]],[`R2.2`,`LED2.A`],[`LED1.K`,`ESP1.GND2`,[1500,900],[1500,100]],[`LED2.K`,`ESP1.GND2`,[1500,600],[1500,100]]].map(([e,n,...i],a)=>{let[o,s]=[e,n].map(e=>{let[t,n]=e.split(`.`);return{part:r.find(e=>e.label===t).id,pin:n}}),c=e=>t(r[e.part-1],e.pin);return{id:100+a,view:`schematic`,points:[c(o),...i,c(s)],from:o,to:s}});for(let t of r)if(!e[t.type])throw Error(t.type);return{format:`electronmouvement`,version:1,title:`ESP32 : deux LED`,notes:`Lancez la simulation : les LED s'allument à tour de rôle. Changez delay(500) pour changer le rythme.`,nextId:200,parts:r,wires:i}}export{r as sampleEsp32};