const fs=require('fs');let c=fs.readFileSync('sim2.js','utf8');
c=c.replace("newGame({kaveri:true,ankara:G})","newGame({kaveri:true,ankara:G,rt:RT})").replace("process.argv[2]+'}'","'0,rt:'+process.argv[3]+'}'").replace("rt:RT","ankara2:0").replace("'0,rt:'","'0,ankara2:'");
eval(c.replace("ankara:G,ankara2:0","rt:G").replace("'0,ankara2:'+process.argv[3]","process.argv[3]"));
