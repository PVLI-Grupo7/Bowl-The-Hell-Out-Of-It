export default class Wall extends Phaser.GameObjects.TileSprite{
    constructor(scene, x, y, texture, w, h, escalaTile = 0){
        super(scene, x, y, w, h, texture);

        if (escalaTile > 0) this.setTileScale(escalaTile);
        else this.setTileScale(w / this.frame.width, h / this.frame.height);

        this.scene.add.existing(this);

        //Fisicas y config del body
        scene.physics.add.existing(this,true);
        this.body.setSize(w,h);

    }

}
