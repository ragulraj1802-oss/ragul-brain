const fs=require('fs'),path=require('path');
const FILE=path.join(__dirname,'..','data.json');
function fresh(){return{passwordHash:null,salt:null,chat:[],memories:[],tasks:[],learned:[],unknown:[],proposals:[],learningLog:[],settings:{},training:{chats:0,feedbackGood:0,feedbackBad:0,corrections:0,autoLearned:0,selfTrains:0,lastSelfTrain:null,lastQuestion:null,unknownCounts:{},autoTeachLog:[]},brain:{version:'3.0.0',retrains:0,learnedCount:0,indexWords:0}};}
function load(){try{return Object.assign(fresh(),JSON.parse(fs.readFileSync(FILE,'utf8')));}catch(e){return fresh();}}
function save(d){fs.writeFileSync(FILE,JSON.stringify(d,null,2));}
module.exports={load,save};
