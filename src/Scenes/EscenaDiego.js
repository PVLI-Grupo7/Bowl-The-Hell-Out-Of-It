import Player from "../Game_Objects/Player.js"
import ball from "../Game_Objects/BowlingBall.js";
import Wall from "../Game_Objects/Wall.js";
import Obstacle from "../Game_Objects/Obstacle.js";
import PinManager from "../Game_Objects/PinManager.js";
import Levels from "../Game_Objects/Levels.js";
import Inventario from "../Game_Objects/inventario.js"

export default class EscenaDiego extends Phaser.Scene {
    constructor() {
        super({ key: "Level_Diego" });
    }

    preload(){
    }

    create(){
        //Aqui se crea el jugador y su inventario (si no existe ya)
        if (!this.game.registry.has("inventario")) {
            this.game.registry.set("inventario", new Inventario());
        }
        this.inventario = this.game.registry.get("inventario");

        const personaje = this.registry.get("gameManager").pj;
        this.player = new Player(this, 300, 200, personaje, this.inventario, 
            (nuevaPuntuacion) => {textScore.setText("Puntos: " + nuevaPuntuacion);});
        this.player.setFlipX(true);

        const textScore = this.add.text(600, 100, "Puntos: " + this.player.score, { font: "34px Arial", fill: "#dbd3d3" });
        textScore.setOrigin(0, 0);
        textScore.setScrollFactor(0,0);

        this.add.image(0, 315, "suelo_pista").setOrigin(0,0).setDepth(-1);

        this.box = {};
        this.box.wallUp = new Wall(this, this.scale.width/2, 300, "pared_arriba", this.scale.width, 30);
        this.box.wallDown = new Wall(this, this.scale.width/2, 580, "pared_abajo", this.scale.width, 30);
        this.box.wallLeft = new Wall(this, 10, 440, "pared_izq", 30, this.scale.height/2);

        this.levels = Levels;
        this.levelData = this.levels[this.registry.get("level")];
        console.log(this.levelData);

                
        //Posiciones donde aparecen obstaculos en orden
        this.obsPos = [{ x : 400, y : 450},{x : 500, y : 450}] ;      
        this.obstacles = [];

        for(let i = 0; i < this.levelData.obstacles; i++){
            this.obstacles.push(new Obstacle(this, this.obsPos[i].x, this.obsPos[i].y , "Roca" , 15));
        }
        console.log(this.obsPos.length);
        //Guardamos las vidas
        this.ballsLeft = this.levelData.lives;
        this.pManager = new PinManager(this, 650, 450, 40, this.player);
        //Añadimos colisiones
        for(let c = 0; c < this.pManager.pins.length; c++){

            this.physics.add.collider(this.pManager.pins[c], this.box.wallUp);
            this.physics.add.collider(this.pManager.pins[c], this.box.wallDown);
            this.physics.add.collider(this.pManager.pins[c], this.box.wallLeft);
        }
        //Para que colisionen entre ellos
        this.physics.add.overlap(this.pManager.pins, this.pManager.pins, (a, b) => {
            a.launch(b.body.velocity, b.body.center)
            b.launch(a.body.velocity, a.body.center);
        });

        this.createNewBall();


        //Menú de pausa
        this.teclaEscape = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
        this.teclaEscape.on("down", () => {
            if (this.scene.isActive("menuPausa")) return;   //sólo se puede abrir si está cerrada
            //lanzo la escena y mando el key de esta para que el init del menu de pausa lo pille
            this.scene.launch("menuPausa", {previousScene: this.scene.key});
            this.scene.pause();
        })

        //Para detectar si ya ha perdido
        this.defeated = false;
        //Resetar con R
        this.input.keyboard.on("keydown-R", this.resetBall,this);


        this.trows = 0;
    }

    update(time,delta){
        // if (this.allPinsDown()){
        //  this.actualLvl = this.registry.get("level")
        //  if(this.actualLvl >= 2){
        //     console.log("¡Has ganado!!");
        //     this.scene.start("MainMenu");
        //     return;
        //  }
        //  this.actualLvl++;
        //  this.registry.set("level", this.actualLvl);
        //  this.scene.start("EscenaAlejandro");
        //  return;
        // }

        // if(this.ballsLeft <= 0){
        //     if(!this.defeated){
        //         this.defeated = true;
        //         //Ponemos delay por si acaso hay algun bolo moviendose
        //         this.time.delayedCall(2000, () => this.checkDefeat());
        //     }
        //     return;
        // }
        if (!this.ball) 
            {
                this.createNewBall();
                //Se encarga de controlar el reinicio de los pines
                this.updateTrows();
            }
        this.ball.update(time,delta);
        if(this.ball.body.left > this.scale.width || (this.ball.hasAlreadyBeenThrown && (this.ball.body.velocity.x == 0 && this.ball.body.velocity.y == 0)))this.killBall();
    }

    //Metodos extra para la demo
    createNewBall(){
        // if(this.ballsLeft <= 0){
        //     return;
        // } 

        this.player.bolasLanzadas();
        this.ball = new ball(this, 100, 450, "Ball" ,Phaser.Math.Between(0, 15) , 50, 2, this.ballsLeft);

        this.ballColliders = [];
        this.ballColliders.push(
            this.physics.add.collider(this.ball, this.box.wallUp ,() => this.soundBall()),
            this.physics.add.collider(this.ball, this.box.wallDown, () => this.soundBall()),
            this.physics.add.collider(this.ball, this.box.wallLeft, () => this.soundBall()),
        );
        
        for(let i = 0; i < this.obstacles.length; i++){
            this.ballColliders.push(this.physics.add.collider(this.ball, this.obstacles[i], () => this.soundBall() ));
        }

        for(let c = 0; c < this.pManager.pins.length; c++){
            //Cuando colisiona con la bola se cae
            this.ballColliders.push(
                this.physics.add.overlap(this.ball, this.pManager.pins[c], (ball, pin) => {
                    if (pin.launch(ball.body.velocity, ball.body.center)){
                        ball.body.velocity.scale(0.8);
                    }
                })
            )
        }
    }
    //Metodos extra para la demo
    killBall() {
        if (this.ball) {
            this.ballsLeft--;
            console.log("Vidas restantes: " + this.ballsLeft);
            this.ball.body.enable = false;
            this.ballColliders.forEach(collider => collider.destroy());
            this.ballColliders = [];
            this.ball.destroy();
            this.ball = null;
        }
    }

    //Metodo para la demo
    allPinsDown() {
    return this.pManager.pins.every(pin => pin.hasBeenLaunched);
    }

    resetBall(){
        if(!this.ball) return;

        //Si no se ha lanzado no resta vida
        if(this.ball.hasAlreadyBeenThrown) this.killBall();
        else {
            this.ballsLeft++;
            this.killBall();
        }
    }

    checkDefeat(){
        if(this.allPinsDown()) return;

        console.log("Has perdido :(");
        this.scene.start("MainMenu");
        return;
    }

    updateTrows(){

        this.time.delayedCall(300, ()=>{

            if (this.trows % 2 == 0){
                if (this.pManager.checkDownPins()){
                    this.trows = this.trows + 2;
                    this.pManager.resetPins();
                }
                else this.trows++;
            } 
            else {
                this.trows++;
                this.pManager.resetPins();
            }

        })
                
    }

    soundBall(){
        this.sound.play("colision_bola");
    }
}