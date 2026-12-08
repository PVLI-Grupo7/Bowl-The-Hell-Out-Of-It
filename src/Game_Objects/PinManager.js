import Pin from "./Pin.js";
import CommonPin from "./Pines/PinComun.js";
import ClonePin from "./Pines/PinClone.js";
import DiamondPin from "./Pines/PinDiamante.js";
import GoldenPin from "./Pines/PinDorado.js";
import MatryoshkaPin from "./Pines/PinMatryoshka.js";
import RocketPin from "./Pines/PinMisil.js";

export default class PinManager {
    constructor(scene, x, y, spacing, player = null, texture = "Pin_Sprite"){
        
        this.scene = scene;

        this.pins = [];
        
        //Filas del triangulo
        const rows = 4;
        // Para poderlo ir avanzando
        this.x = x;

        for(let r = 0; r < rows; r++){
            //Como en cada fila queremos que haya un bolo mas
            const pinsInRow = r + 1;

            //Cada fila queda mas lejos que la de antes
            const rowX = x + r * spacing;
            //Centramos los bolos
            const startY = y - (pinsInRow - 1) * spacing / 2;

            for(let i = 0; i < pinsInRow; i++){
                const pin = new CommonPin(scene, rowX, startY + i * spacing, texture, 30, 75, player, 2);
                this.pins.push(pin);
            }
        }
    }

    resetPins(){
        this.pins.forEach(pin => {
            pin.resetPin();
        });
    }

    //cuenta todos los pines derrumbados
    checkDownPins(){
        let cont = 0;
        for (const pin of this.pins){
            if(pin.hasBeenLaunched) cont++;
        }
        return cont;
    }

    //Cuenta todos los pines derribados con la ultima bola lanzada
    checkNewDownPin(){
        let cont = 0;
        for (const pin of this.pins){
            if(pin.hasBeenLaunched && pin.scoreAlreadyRead == false) cont++;
        }
        return cont;
    }

    pinquantity(){
        return this.pins.length;
    }

    checkScoreDownPins(scoreThisTurn = 0, pinsTrownThisTurn = 0){
        let score = scoreThisTurn;
        let pinsTrown = pinsTrownThisTurn + this.checkNewDownPin();
        let anotherCheckNeeded = false;
        for (const pin of this.pins){

            //Hacemos un check para saber si este pin esta volando
            if (pin instanceof RocketPin && pin.isflying) {
                anotherCheckNeeded = true;
                continue;
            }

            //Leemos la puntacion de los pines y los marcamos como leidos, además llamamos a los efectos de los pines
            if (pin.hasBeenLaunched && pin.scoreAlreadyRead == false) {
                
                if(!pin.burned){
                    score += pin.score;
    
                    //Esto es solo para los pines Matriosca y se resta uno ya que el efecto de este pin cuenta los demas pines tirados menos si mismo
                    if (pin instanceof MatryoshkaPin) score += pin.returnExtraScore(pinsTrown -1)
                }    

                pin.scoreAlreadyRead = true;

                if (typeof pin.extraEffect === "function"){
                    if (pin instanceof RocketPin ) {
                        if(!pin.hasTakenOff) {
                            let target = this.returnPinUp();
                            if (target != undefined){
                                pin.extraEffect(this.returnPinUp());
                                anotherCheckNeeded = true;
                                target.hasTargetStrikeAssigned = true;
                            }
                        }
                    }
                    else pin.extraEffect();
                }
            }
        }
        return {score: score,needsAnotherCheck: anotherCheckNeeded, pinsTrowThisTurn:pinsTrown};
    }

    //Devuelve el valor monetario de todos los pines diamante
    checkGoldReward(){
        let gold = 0;
        for (const pin of this.pins){
            if (pin.goldReward) gold += pin.returnGoldValue();
        }
        return gold;
    }

    //Devuelve el primer pin que estea de pie o undefined si no hay ninguno de pie (tambien comprueba que no este apunto de ser destrozado por un misil)
    returnPinUp(){
        return this.pins.find(pin => !pin.hasBeenLaunched && !pin.hasTargetStrikeAssigned);
    }

    moveTo(newX){
        const desplazamiento = newX - this.x;
        
        this.pins.forEach(pin => {
            pin.initialX += desplazamiento;
        });
        
        this.x = newX;
    }
}