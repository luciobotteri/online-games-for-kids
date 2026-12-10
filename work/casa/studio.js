function studio(f){
 rain(316,27,73,102);
 hot(553,130,82,211,'Cucina',()=>go(1));
 hot(171,129,111,52,'Computer',()=>toggle('screen','Una prova sul simulatore!'));
 if(f.screen){box(122,107,99,41,'#243047');for(let i=0;i<7;i++)R(128+i%3*3,111+5*i,22+10*Math.sin(i+t),2,[W,A,Y,G][i%4]);box(186,110,24,35,'#17192b');icon('home',198,127,.9)}
 hot(166,201,77,80,'Sedia',()=>toggle('swivel','Giro sulla sedia!'),167,285);
 if(f.swivel){for(let j=0;j<3;j++)R(165+32*Math.sin(t*5+j*.5),184+3*j,6,1,W)}
 hot(455,184,99,113,'Batteria',()=>{toggle('pads','Accendi i pad');});
 if(f.pads)for(let [x,y] of [[453,155],[478,154],[454,176],[487,176]]){E(x,y,10,4,'#37212a');E(x,y,8,3,'#696375');R(x-4,y-2,7,1,'#afa099')}
 hot(41,172,67,130,'Chitarra e basso',()=>toggle('guitars','Quale preferisci?'));
 if(f.guitars){box(10,73,60,24,W);for(let i=0;i<2;i++){E(25+i*29,87,6,6,i?Y:A);R(24+i*29,75,3,14,L)}}
 hot(197,66,156,56,'Le città',()=>toggle('city','Napoli e Barcellona'));
 if(f.city)icon('heart',f.screen?159:237,66,1.3);
 lamp(88,108);
 if(s.mem.includes('picture'))icon('picture',268,112,1.65);
 npc(3,340,289,2.77,-1);
}
