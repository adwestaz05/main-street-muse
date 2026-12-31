// Demo v14 web encode (720p, ~13MB) embedded base64 in chunks (connector file limit)
const fs=require('fs'),path=require('path');
const b64=[...require('./video-data-01.js'),...require('./video-data-02.js'),...require('./video-data-03.js'),...require('./video-data-04.js'),...require('./video-data-05.js'),...require('./video-data-06.js'),...require('./video-data-07.js'),...require('./video-data-08.js'),...require('./video-data-09.js'),...require('./video-data-10.js'),...require('./video-data-11.js'),...require('./video-data-12.js'),...require('./video-data-13.js'),...require('./video-data-14.js'),...require('./video-data-15.js'),...require('./video-data-16.js'),...require('./video-data-17.js'),...require('./video-data-18.js'),...require('./video-data-19.js'),...require('./video-data-20.js')].join('');
const out=path.join(__dirname,'..','public','video');fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'demo.mp4'),Buffer.from(b64,'base64'));
console.log('demo video written');
