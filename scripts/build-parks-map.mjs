// Regenerates src/data/parks-map.json. Only needed if a park is added or renamed.
// Coordinates: Wikipedia, "List of national parks of the United States".
// First run: npm i --no-save d3-geo topojson-client topojson-simplify us-atlas
import fs from 'fs';import {createRequire} from 'module';const require=createRequire(import.meta.url);
import {geoAlbersUsa,geoPath} from 'd3-geo';import * as tc from 'topojson-client';import * as ts from 'topojson-simplify';
const us=require('us-atlas/states-10m.json');
let t=ts.presimplify(us);t=ts.simplify(t,0.012);t=ts.filter(t,ts.filterWeight(t,0.02));
const p=geoAlbersUsa().scale(1300).translate([487.5,305]);
const round=s=>s.replace(/-?\d+\.\d+/g,n=>(+n).toFixed(1).replace(/\.0$/,''));
const path=geoPath(p);
const nation=round(path(tc.merge(t,t.objects.states.geometries))||'');
const borders=round(path(tc.mesh(t,t.objects.states,(a,b)=>a!==b)));
const parks=fs.readFileSync(new URL('./national-parks.txt',import.meta.url),'utf8').trim().split('\n').map(l=>{const [name,a,b]=l.split('|');const q=p([+b,+a]);if(!q)throw name;return {name,x:Math.round(q[0]*10)/10,y:Math.round(q[1]*10)/10}});
fs.writeFileSync(new URL('../src/data/parks-map.json',import.meta.url),JSON.stringify({width:975,height:610,total:63,offMap:['American Samoa','Virgin Islands'],nation,borders,parks}));
console.log(nation.length,borders.length,parks.length)
