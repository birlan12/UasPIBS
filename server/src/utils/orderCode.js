function makeOrderCode(){return `SUSH${Date.now().toString(36).toUpperCase().slice(-6)}${Math.floor(Math.random()*900+100)}`};module.exports={makeOrderCode}
