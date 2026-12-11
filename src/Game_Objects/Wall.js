export default class Wall extends Phaser.GameObjects.Image{
    constructor(scene, x, y, texture, w, h){
        super(scene, x, y, texture);
        
        this.setDisplaySize(w,h);

        // if (escalaTile > 0) this.setTileScale(escalaTile);
        // else this.setTileScale(w / this.frame.width, h / this.frame.height);

        this.scene.add.existing(this);

        //Fisicas y config del body
        scene.physics.add.existing(this,true);
        this.body.setSize(w,h);

    }

}