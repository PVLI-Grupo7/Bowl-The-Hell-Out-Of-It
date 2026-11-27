export default class RastroLujuria extends Phaser.GameObjects.Image{
    constructor(scene, x, y, texture, sizeMultiplayer, trows){
        
        super(scene, x, y, texture);

        this.scene.add.existing(this);



        this.lastBallBoosted = trows;

        scene.physics.add.existing(this);
        this.body.setCircle(15/2);

        this.setScale(sizeMultiplayer);

        this.setAlpha(0.5);

        this.setDepth(-1);
    }

}