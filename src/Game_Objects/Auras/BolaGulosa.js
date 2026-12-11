import BowlingBall from "../BowlingBall.js";
//Esta bola automáticamente se vuelve pesada teniendo los efectos de ser pesada, y tras ser lanzada crecerá a lo largo de la pista hasta tener un tamaño equivalente al doble de su tamaño original.
export default class GulaBall extends BowlingBall {

    constructor(scene, x, y, texture, frame, radius, skin) {

        super(scene, x, y, texture, frame, radius, 2 ,3 ,6,skin);

        this.weight = 3;

        this.growDelay = 200;
        this.growDuration = 1000;

        this.trowWait = null;

        this.isFullyGrown = false;

        this.startingRadius = radius;
        this.sizeMultiplayer = 2;
        this.growStartTimer = null;


        this.growProgres = 1/this.sizeMultiplayer;
    }

    update(time,delta){
        super.update(time,delta);

        if (this.hasAlreadyBeenThrown){
            if (this.trowWait == null)this.trowWait = time + this.growDelay;

            if (time > this.trowWait && this.isFullyGrown == false){
                
                if(this.growStartTimer == null) this.growStartTimer = time;

                this.growProgres = Math.min((time - this.growStartTimer) / this.growDuration,1);

                let currentRadius = this.startingRadius *(1 + (this.sizeMultiplayer - 1) * this.growProgres);

                this.scaleObject(currentRadius);

                if (this.growProgres >= 1) this.isFullyGrown = true;

                console.debug("Esta creciendo la bola");
            
            }

        }
    }

    scaleObject(radious){
        this.body.setCircle(radious/2, -radious/2, -radious/2);
        this.ball.setDisplaySize(radious,radious);
        if (this.shine){
            this.shine.setDisplaySize(radious*1.2,radious*1.2);
            this.maskShape.setDisplaySize(radious*1.2,radious*1.2);
        }
        if(this.skin != 0){
            this.skinImage.setDisplaySize(radious*1.8,radious*1.8);
        }
    }

    smashRock(obs){
        obs.destroy();
        if(typeof this.scene.reasignarColisionesObtaculosBola === "function") this.sceneRef.reasignarColisionesObtaculosBola();
        else(console.debug("A la escena le falta el metodo reasignarColisionesObtaculosBola para que la bola gulosa funcione"));
    }


}