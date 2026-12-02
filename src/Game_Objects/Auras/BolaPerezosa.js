import BowlingBall from "../BowlingBall.js";
//Esta bola se volverá intangible por un tiempo tras entrar en contacto con un obstáculo, en este estado no será afectada por obstáculos y los podrá atravesar (en caso de llegar a los pines siendo intangible esta podría atravesarlos y pasar sin derribarlos)
export default class PerezaBall extends BowlingBall {

    constructor(scene, x, y, texture, frame, radius, collisioncheck) {

        super(scene, x, y, texture, frame, radius, 2 ,3 ,3);

        this.startCounting = false;
        this.startTime = 0;
        this.duration = 300;
        this.transparency = 50;

    }

    update(time,delta){
        super.update(time,delta);
        if (!this.startCounting) return;

        if(this.startTime == 0) this.startTime = time;

        if (time - this.startTime > this.duration) this.endGhost();

    }


    desvanecer() {
        this.scene.tweens.add({
        targets: this,
        alpha: 0.5,
        duration: 100, // 0.1 segundo
        ease: "Linear"
        });
    }

    aparecer() {
        this.scene.tweens.add({
        targets: this,
        alpha: 1,
        duration: 100, // 0.1 segundo
        ease: "Linear"
        });
    }


    startGhost(){
        this.desvanecer();
        this.startTime = 0;
        this.startCounting = true;
    }

    endGhost(){
        this.aparecer();
        this.startCounting = false;
        if(typeof this.scene.reasignarColisionesObtaculosBola === "function") this.sceneRef.reasignarColisionesObtaculosBola();
        else(console.debug("A la escena le falta el metodo reasignarColisionesObtaculosBola para que la bola fantasma funcione"));
        
    }
}