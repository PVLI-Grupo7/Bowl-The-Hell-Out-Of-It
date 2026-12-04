
export default class Pin extends Phaser.GameObjects.Sprite{
    constructor(scene, x, y, texture, width, height, player = null, sprite = 0){
        super(scene, x, y, texture, sprite);

        this.scene.add.existing(this);
        //Para que al girar gire sobre el centro y el collider no se descuadre
        this.setOrigin(0.5, (this.height - this.width / 2) / this.height);
        //Fisicas y config del body
        scene.physics.add.existing(this);

        //El collider es un circulo sobre el cuerpo gordo del bolo (vista desde arriba)
        const radio = this.width / 2;
        const offsetX = 0;
        const offsetY = this.height - this.width;
        this.body.setCircle(radio, offsetX, offsetY);
        this.body.setDamping(false);
        this.body.setDrag(80,80);
        this.body.setBounce(0.3);
        //Apariencia y colocacion del sprite sobre el collider
        this.setDisplaySize(width, height);

        //Para detectar si esta caido
        this.isDown = false;

        //Variables para manjear la colision con la bola y otros pines
        this.minLaunchSpeed = 10;
        this.speedAbsorvedPercent = 0.5;
        this.hasBeenLaunched = false;

        this.score = 1;
        this.scoreAlreadyRead = false;
        //Para el magma
        this.burned = false;

        //Añadidos para el sistema de puntajes
        this.points = 1; //En promedio suele ser este el puntaje que otorgan la mayoria de pines al ser derribado
        this.effectPostLaunch = false; //Si pondra en true cuando las variantes de los pines hagan algo extra al ser lanzados

        this.initialX = x;
        this.initialY = y;

        this.player = player;

        this.sceneRef = scene;


        //Variable que anota si esta siendo en este instante perseguido por un pin misil
        this.hasTargetStrikeAssigned = false;
    }

    preload(){
        if (!this.game.registry.has("player")) {
            return;
        }
        this.player = this.game.registry.get("player");
    }

    knockDown(){
        if(this.isDown) return;
        this.isDown = true;
        this.scene.sound.play("pin_cayendo");
        this.fallingAnimation();

        
        if (this.player)
            this.player.pinTirado(this.points);
    }

    fallingAnimation(){
        this.scene.tweens.add({
            targets: this,
            angle: 90,
            duration: 300
        });
    }

    launch(colisionVelocity, colisionPosition ){
        //En caso de que ya haya sido empujado no lo empujamos  de nuevo
        if (this.hasBeenLaunched) return false;

        //Calcula el vector unitario desde el centro del objeto que colisiona al centro de este pin
        const colisionDirection  = new Phaser.Math.Vector2(this.body.center.x - colisionPosition.x, this.body.center.y - colisionPosition.y).normalize();

        //Calcula la velocidad al la que debe ser disparado el pin
        const colisionSpeed = colisionVelocity.dot(colisionDirection);

        if(colisionSpeed < this.minLaunchSpeed) return false;
        else{
            //Fijamos la velocidad del pin a la resultante del impacto * porcentaje de absorcion de velocidad del pin
            this.body.setVelocity(colisionDirection.x * colisionSpeed * this.speedAbsorvedPercent,colisionDirection.y * colisionSpeed * this.speedAbsorvedPercent,);
            //Tumbamos el pin
            this.knockDown()
            this.hasBeenLaunched = true;
            return true;
        }

    }

    //Metodo que de normal no hace nada, pero que cada pin que lo necesite cambiara
    extraEffect(){
        return;
    }

    resetPin(){
        this.body.setEnable(false);

        this.scoreAlreadyRead = false;
        this.burned = false;
        this.hasTargetStrikeAssigned = false;

        this.scene.tweens.add({
            targets: this,
            alpha: 0,
            duration: 500,
            ease: 'linear',

            onComplete: () => {
            this.setPosition(this.initialX, this.initialY);
            this.setAngle(0);
            
            this.hasBeenLaunched = false;
            this.isDown = false;

            this.body.reset(this.initialX,this.initialY);

            
            this.scene.tweens.add({
                targets: this,
                alpha: 1,
                duration: 500,
                ease: 'Linear',

                onComplete: () => {
                    this.body.setEnable(true);
                }

            });

            }
        });

    }
}