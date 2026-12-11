export default class BowlingBall extends Phaser.GameObjects.Container{
    constructor(scene, x, y, texture, frame, radious, weight = 2, lives = 3, aura = 0, skin = 1, inactive = false){
        super(scene, x, y);
        
        this.sceneRef = scene;
        this.scene.add.existing(this);
        this.inactive = inactive;

        //Fisicas y config del body
        if (!this.inactive){
            scene.physics.add.existing(this);
            this.body.setCircle(radious/2, -radious/2, -radious/2);
            this.body.setBounce(0.75);
        }

        
        //Apariencia de la bola
        
        this.setDepth(100);

        this.ball = this.scene.add.sprite(0,0,texture,frame).setOrigin(0.5,0.5).setDisplaySize(radious,radious);

      
        this.aura = aura;
        if (this.aura != 0){

            this.shine = this.scene.add.sprite(0, 0, 'Aura', this.aura).setOrigin(0.5, 0.5).setDisplaySize(radious*1.2,radious*1.2);
            this.maskShape = this.scene.add.image(0,0,"ShineMask").setOrigin(0.5,0.5).setDisplaySize(radious*1.2,radious*1.2);

            this.add([this.ball,this.shine,this.maskShape]);
            this.maskShape.setVisible(false);
            this.shine.enableFilters();
            this.shine.filters.external.addMask(this.maskShape);

            let timeofshine = 1000
            if (inactive) timeofshine = 2000

            this.scene.tweens.add({
                targets: this.maskShape,
                y: { from: -50, to: 50 },
                duration: timeofshine,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }
        else this.add([this.ball]);

        this.skin = skin;
        if (this.skin != 0){
            this.skinImage = this.scene.add.sprite(0,0,"BallSkins", this.skin).setOrigin(0.5, 0.5).setDisplaySize(radious*1.8,radious*1.8);
            this.skinImage.setDepth(300);
            this.add(this.skinImage);
            this.skinRotates = this.getSkinRotation()
        }

        if (!this.inactive){
            //Propiedades de la bola (En el futuro quizas tenga un constructor masivo donde se le pasen todas sus propiedades)
            //Peso, ligero = 1, medio = 2, pesado = 3
            this.weight = weight;

            this.hasAlreadyBeenThrown = false;

            this.lives = lives;
            
            //Guardamos la pos inicial
            this.startX = x;
            this.startY = y;
            // Velocidad a la que sale disparada
            // this.startSpeed = 500;
            //Usualmente le pongo como 0.2 de friccion
            this.friction = 0.2;
            //Velocidad de giro segun su velocidad
            this.spinSpeed = 2;

            //Variables
            this.arrowAmplitude = 0.5;
            this.arrowOSpeed = 0.003;
            this.powerOSpeed = 0.004;
            this.stage = 0;
            this.maxSpeed = 800;
            //Inputs
            scene.input.on("pointerdown", this.onClick, this);
            scene.events.on("pause", this.pauseSound, this);
            scene.events.on("resume", this.resumeSound, this);
            // Flechas
            this.arrow = scene.add.image(this.x + 18, this.y, "direction_arrow").setOrigin(0, 0.5).setFlipX(true).setDisplaySize(90,35);
            this.powerFull = scene.add.image(this.x - 50, this.y  + 60 , "full_powerBar").setDisplaySize(12,150).setOrigin(0.5, 1).setVisible(false);
            this.powerEmpty = scene.add.image(this.x - 50, this.y  + 60 , "empty_powerBar").setDisplaySize(12,150).setOrigin(0.5, 1).setVisible(false);

            //SONIDO
            // Bola rodando
            this.rollingSound = this.scene.sound.add("bola_rodando", {loop: true});
        }
        

    }

    update(time,delta){

        if (this.inactive || !this.active || !this.body) {
            return;
        }
        //Metodo para aplicar el movimiento
        this.updateMovement(delta);

        //Giramos el sprite segun la velocidad
        this.spin((this.spinSpeed * (delta /1000) * this.body.velocity.length()));


        this.updateBars(time);
        
    }

    spin(angle){
        this.ball.angle += angle;
        if (this.skinRotates && this.skinImage)this.skinImage.angle += angle;
    
    }

    updateMovement(delta){

        if (!this.body) return;

        const vx = this.body.velocity.x;
        const vy = this.body.velocity.y;

        //Aplicamos friccion
        const drag = Math.exp(-this.friction * delta / 1000);
        this.body.setVelocity(vx* drag, vy* drag);

        // Controlamos el sonido de rodadura
        const speed = this.body.velocity.length();

        if (this.hasAlreadyBeenThrown && speed > 8) {
            if (!this.rollingSound.isPlaying) {
                this.rollingSound.play();
            }
        } else {
            if (this.rollingSound.isPlaying) {
                this.rollingSound.stop();
            }
        }
        
        //Frenamos la bola si esta cerca de pararse para que no se mueva demasiado tiempo
        if (this.body.velocity.length()  < 8){
            this.body.setVelocity(0,0);
        }

    }

    updateBars(time){
        if(this.stage == 0){
            //Direccion hacia la que ira la bola
            const rot = Math.sin(time * this.arrowOSpeed) * this.arrowAmplitude;
            this.arrow.setRotation(rot);
        }else if(this.stage == 1){
            //La barra y la fuerza van segun el tiempo desde que empezo la carga
            const currentTime = time - this.powerStartTime;
            this.power = (1 - Math.cos(currentTime * this.powerOSpeed)) / 2;
            
            //Se destapa la imagen segun el power
            const cutH = this.powerFull.height * this.power;
            this.powerFull.setCrop(0, this.powerFull.height - cutH, this.powerFull.width, cutH);
        }
    }

    //Se llama al hacer click
    onClick(){
        if (!this.inactive){
            if(this.stage == 0){
                //Paramos la flecha y mostramos la de la fuerza
                this.powerStartTime = this.scene.time.now;
                
                this.powerFull.setCrop(0, this.powerFull.height, this.powerFull.width, 0);
                this.powerEmpty.setVisible(true);
                this.powerFull.setVisible(true);

                this.stage++;
            }else if(this.stage == 1){
                this.scene.sound.play("Lanzamiento_bola");
                //Al lanzar pierde una "vida"
                this.lives--;
                // Cuando se lanza la bola, no queremos ver mas las flechas
                this.arrow.setVisible(false);
                this.powerEmpty.setVisible(false);
                this.powerFull.setVisible(false);
                //Calculamos la velocidad 
                const vx = Math.cos(this.arrow.rotation) *  this.power * this.maxSpeed;      
                const vy = Math.sin(this.arrow.rotation) * this.power * this.maxSpeed;
                this.body.setVelocity(vx, vy);
                this.stage++;

                this.hasAlreadyBeenThrown = true;
            }
        }

    }

    //Para pausar sonidos cuando se entra al menu de pausa(de moemnto solo el que rueda)
    pauseSound(){
        if(this.rollingSound && this.rollingSound.isPlaying)
            this.rollingSound.pause();
    }

    resumeSound(){
        if(this.rollingSound && this.rollingSound.isPaused)
            this.rollingSound.resume();
    }

    //Resetea la pelota a su posicion inicial si le quedan vidas
    reset(){
        if(this.lives <= 0) return;

        this.body.reset(this.startX,this.startY);
        this.arrow.setVisible(true);
        this.powerEmpty.setVisible(false);
        this.powerFull.setVisible(false);
        this.stage = 0;
        this.hasAlreadyBeenThrown = false;
    }

    //Metodo para cargarse elementos que causan problemas al borrar la bola
    destroy(fromScene) {
        if (this.sceneRef){
            this.sceneRef.input.off("pointerdown", this.onClick, this);
            this.sceneRef.events.off("pause", this.pauseSound, this);
            this.sceneRef.events.off("resume", this.resumeSound, this);
        }

        if (this.rollingSound) {
            this.rollingSound.stop();
            this.rollingSound.destroy();
        }

        this.arrow?.destroy();
        this.powerEmpty?.destroy();
        this.powerFull?.destroy();


        super.destroy(fromScene);
    }

    speedUp(boost){
        if (!this.hasAlreadyBeenThrown) return;
        this.body.velocity.scale(boost);
    }

    getSkin(){
        const inventario = this.sceneRef.registry.get("inventario");
        return inventario.getSkin();
    }

    getSkinRotation(){
        const inventario = this.sceneRef.registry.get("inventario");
        return inventario.returnBallSkinRotates();
    }
}