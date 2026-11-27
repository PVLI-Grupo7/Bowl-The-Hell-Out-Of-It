import BowlingBall from "../BowlingBall.js";
//Al entrar en contacto con un bolo, explota y derriba todos los bolos en una pequeña área de efecto, además en caso de impactar contra un obstáculo que no pueda atravesar esta explotará destruyendo el obstáculo.
export default class IraBall extends BowlingBall {

    constructor(scene, x, y, texture, frame, radius) {

        super(scene, x, y, texture, frame, radius, 2 ,3 ,5);

        this.explosionRadious = 125;
        this.explosionStrengh = 500;
        this.hasExploted = false;


    }

    detonate(colision = null){

        if (this.hasExploted) return;
        if (colision && colision.isDown) return;
        this.hasExploted = true;

        const explosionX = this.x;
        const explosionY = this.y;
        const scene = this.sceneRef;

        this.body.setVelocity(0,0);
        this.body.enable = false;

        //Circulo que representa la explosion de la bola
        const explosion = scene.add.circle(
            explosionX,
            explosionY,
            this.explosionRadious/2,
            0xDC143C,
            0.5
        );

        explosion.setDepth(200);

        scene.tweens.add({
            targets: explosion,
            scale: 2,
            alpha: 0,
            duration: 300,
            onComplete: () => explosion.destroy()
        });

        //Obstaculos pillados por la explosion
        // for (const obstacle of Object.values(scene.obtacles)) {

        //     //Continue permite saltarse una ejecucion del bucle for, lo vi viendo a alguien implementar algo parecido
        //     if (!obstacle || !obstacle.active)continue;

        //     const distance = Phaser.Math.Distance.Between(explosionX,explosionY,obstacle.x,obstacle.y);

        //     if(distance < this.explosionRadious){
        //         //Mire como hacer para detertar si hay una propiedad antes de chequearla

        //         if (obstacle.explotes === undefined || obstacle.explotes == true){
        //             obstacle.destroy();
        //         }
        //     }
        // }
        //Pines pillados por la explosion

        for(const pin of scene.pManager.pins){

            if (!pin || pin.hasBeenLaunched) continue;

            const distance = Phaser.Math.Distance.Between(explosionX,explosionY,pin.x,pin.y);
            if (distance < this.explosionRadious){
                const direction = new Phaser.Math.Vector2(pin.body.center.x - explosionX,pin.body.center.y - explosionY).normalize();

                const explosionVelocity = direction.scale(this.explosionStrengh);
                
                pin.launch(explosionVelocity,new Phaser.Math.Vector2(explosionX, explosionY));
            }
        }
    }

}