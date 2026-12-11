import Pin from "../Pin.js";
//Este pin derriba otro pin tras terminar la tirada en caso de que quede otro en pie
//Este creo que tambien voy a esperame a montar el sistema de lanzamientos del nivel y tambien lo implemento desde allí
export default class RocketPin extends Pin{
    constructor(scene,x,y,texture,witdh,height){
        super(scene, x, y, texture,witdh,height,null,3);

        this.explosionRadious = 10;
        this.explosionStrengh = 50;
        this.hasTakenOff = false;
        this.isflying = false;
    }

    extraEffect(target){
        if (target == undefined) return;
        if (this.hasTakenOff == true) return;
        this.hasTakenOff = true;
        this.isflying = true;
        this.body.setEnable(false);

        this.risingAnimation(()=>{
            this.flyAnimation(
                this.x,
                this.sceneRef.scale.height-400,
                ()=>{this.TurnAnimation(
                    this.returnAngleDive(
                        target),
                    ()=>{
                        this.flyAnimation(target.x*0.99,target.y*0.99,()=> this.detonatePin())
                    }
                )}
            )
        });

        return;
    }

    risingAnimation(callback = null){
        this.scene.tweens.add({
            targets: this,
            angle: 0,
            duration: 300,
            onComplete: callback
        });
    }

    flyAnimation(x,y, callback = null){
        this.scene.tweens.add({
            targets: this,
            x:x,
            y:y,
            duration: 300,
            onComplete: callback
        });
    }

    TurnAnimation(ang, callback = null){
        this.scene.tweens.add({
            targets: this,
            angle: ang+360,
            duration: 300,
            onComplete:callback
        });
    }

    //metodo que devuelve el valor en grados en que tenemos que girar el pin para que apunte a un objeto target
    returnAngleDive(target){
        return Phaser.Math.RadToDeg(Phaser.Math.Angle.Between(this.x,this.y,target.x,target.y))+90;
    }

    detonatePin(){
        this.setAlpha(0);
        this.isflying = false;


        const explosionX = this.x;
        const explosionY = this.y;
        const scene = this.sceneRef;

        
        //Circulo que representa la explosion del pin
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
    resetPin(){
        super.resetPin()
        this.hasTakenOff = false;
    }

}