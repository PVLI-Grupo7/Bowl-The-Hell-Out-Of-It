import BowlingBall from "../BowlingBall.js";
//Esta bola tras ser lanzada esperará un tiempo y tras esto se acelerará y dejará un rastro por un instante en el que las futuras bolas también se acelerarán.
export default class LujuriaBall extends BowlingBall {

    constructor(scene, x, y, texture, frame, radius, skin, placeRastroFuntion) {
        super(scene, x, y, texture, frame, radius, 2 ,3 ,7,skin);
        this.rastroDelay = 300;
        this.isRastroTerminado = false;
        this.distaceBetweenRastros = 50;
        this.lastRastroPosition = null;
        this.rastroDuration = 600;
        this.maxPluddles = 3;
        this.currentPuddles = 0;
        this.rastroStart = null;
        this.placeRastroFuntion = placeRastroFuntion;
        this.rastroSize = 3;
        console.log(placeRastroFuntion)
    }

    update(time,delta){
        super.update(time,delta);

        if (!this.hasAlreadyBeenThrown) return;
        if (this.isRastroTerminado) return;
        if (this.currentPuddles >= this.maxPluddles) {
            this.isRastroTerminado = true;
            return;
        }
        if (this.rastroStart === null) this.rastroStart = time;

        if (time - this.rastroStart > this.rastroDelay){
            if(time - this.rastroStart < this.rastroDuration+ this.rastroDelay){
                let currentPosition = new Phaser.Math.Vector2(this.x,this.y);
                if ( this.lastRastroPosition === null){
                    this.placeRastroFuntion(currentPosition.clone(),this.rastroSize)
                    this.lastRastroPosition = currentPosition;
                    this.currentPuddles++;
                }
                else{
                    let distancia = currentPosition.distance(this.lastRastroPosition);
                    if (distancia >= this.distaceBetweenRastros){
                        this.placeRastroFuntion(currentPosition.clone(),this.rastroSize)
                        this.lastRastroPosition = currentPosition;
                        this.currentPuddles++;
                    }
                }
            }
            else this.isRastroTerminado = true;
        }
    }

}