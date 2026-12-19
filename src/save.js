export function parseSave(buffer) {
  const view = new DataView(buffer);
  if (buffer.byteLength !== 5159100) throw new Error('No es un archivo system de MHGU para Switch (tamaño inesperado). Extrae primero la partida sin cifrar.');
  const u8 = o => view.getUint8(o), u16 = o => view.getUint16(o,true), u32 = o => view.getUint32(o,true);
  const characters = [];
  for(let i=0;i<3;i++){
    if(!u8(0x28+i))continue;
    const base=0x24+u32(0x34+4*i);
    if(base<0x40 || base+0x11f8c4>buffer.byteLength)throw new Error('La estructura de la partida no es compatible.');
    const name=new TextDecoder().decode(new Uint8Array(buffer,base+0x23b7d,32)).split('\0')[0];
    const charms=[],armor=[],jewels={},weapons=[];
    for(let j=0;j<2000;j++){
      const o=base+0x62ee+j*36, word=u16(o), kind=word&31, id=u16(o+2);
      if(!kind || !id)continue;
      if(kind===6){
        const skills=[[u8(o+12),view.getInt8(o+14)],[u8(o+13),view.getInt8(o+15)]].filter(([s,p])=>s&&s<=205&&p);
        const slots=u8(o+16);
        if(slots<=3)charms.push({id:'save-'+i+'-'+j,kind:id,skills,slots});
      }else if(kind>=1&&kind<=5)armor.push({part:['head','chest','arms','waist','legs'][kind-1],id,level:((word>>5)&31)+1});
      else if(kind>=7&&kind<=21)weapons.push({kind,id,level:((word>>5)&31)+1});
      if(kind>=1&&kind<=21)for(let k=0;k<3;k++){const d=u16(o+6+k*2);if(d)jewels[d]=(jewels[d]||0)+1;}
    }
    const items=new Uint8Array(buffer,base+0x278,5463).slice().reverse();
    let bit=4;
    const read=n=>{let v=0;while(n--){v=(v<<1)|((items[bit>>3]>>(7-(bit&7)))&1);bit++;}return v;};
    for(let j=0;j<2300;j++){const count=read(7),id=read(12);if(count&&id>=2638&&id<=3000)jewels[id]=(jewels[id]||0)+count;}
    characters.push({name,rank:u16(base+0x28),charms,armor,jewels,weapons,slot:i+1});
  }
  if(!characters.length)throw new Error('No hay personajes utilizables en la partida.');
  return characters;
}
