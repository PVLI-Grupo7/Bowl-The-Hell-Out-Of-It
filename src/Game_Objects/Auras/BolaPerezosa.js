import BowlingBall from "../BowlingBall.js";
//Esta bola se volverá intangible por un tiempo tras entrar en contacto con un obstáculo, en este estado no será afectada por obstáculos y los podrá atravesar (en caso de llegar a los pines siendo intangible esta podría atravesarlos y pasar sin derribarlos)
export default class PerezaBall extends BowlingBall {

    constructor(scene, x, y, texture, frame, radius, collisioncheck) {

        super(scene, x, y, texture, frame, radius, 2 ,3 ,3);
        this.canGoTrough = true;




    }

    update(time,delta){
        super.update(time,delta);

        let futureposition = new Phaser.Math.Vector2;
        futureposition.x = this.x + this.body.velocity.x * delta;
        futureposition.y = this.y + this.body.velocity.y * delta;

        if (!this.canGoTrough)return;
        if (checkGhost())

    }

}