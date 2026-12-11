export default class ScoreBoard extends Phaser.GameObjects.Image{
    constructor(scene, x, y){
        super(scene, x, y, "TablaPuntuacion2");
        this.setScale(6);
        this.sceneRef = scene;

        this.pTotal = 0;
        this.pOld = 0;
        this.pMid = 0;
        this.pNew = 0;

        //Aquí me guardo si los ultimos tiros fueron plenos = 2 o semiplenos = 1 o si no se tiraron todos los pines = 0
        this.pMulOld = 0;
        this.pMulMid = 0;
        this.pMulNew = 0;

        scene.add.existing(this);

        //posiciones que almaceno para facilitarme los tweens luego
        this.posicionesTexto = {
            oldest: { x: x - 57, y: y + 40 },
            middle: { x: x -3, y: y + 40 },
            newest: { x: x + 50, y: y + 40 },
            total:  { x: x -3, y: y -13}
        };

        this.textScore = this.sceneRef.add.text(x-3, y-13, '-', { font: "34px Arial", fill: "#dbd3d3" }).setAlign("center").setOrigin(0.5);

        this.scoreLastThreeTurns = {}
        this.scoreLastThreeTurns.oldest = this.sceneRef.add.text(this.posicionesTexto.oldest.x, this.posicionesTexto.oldest.y, '-', { font: "34px Arial", fill: "#dbd3d3" }).setAlign("center").setOrigin(0.5);
        this.scoreLastThreeTurns.middle = this.sceneRef.add.text(this.posicionesTexto.middle.x, this.posicionesTexto.middle.y, '-', { font: "34px Arial", fill: "#dbd3d3" }).setAlign("center").setOrigin(0.5);
        this.scoreLastThreeTurns.newest = this.sceneRef.add.text(this.posicionesTexto.newest.x, this.posicionesTexto.newest.y, '-', { font: "34px Arial", fill: "#dbd3d3" }).setAlign("center").setOrigin(0.5);


        this.UpdateView();
    }

    PuntuacionTotal(){
        this.pTotal += (this.ObtenerPuntos(this.pOld) + this.ObtenerPuntos(this.pMid) + this.ObtenerPuntos(this.pNew));
        this.pOld = '-';
        this.pMid = '-';
        this.pNew = '-';

        this.pMulOld = 0;
        this.pMulMid = 0;
        this.pMulNew = 0;

        this.UpdateView();

        return(this.pTotal);
    }

    //Este metodo se llama cuando la bola termina su recorrido en un nuevo set
    NewSet(score,pleno){
        this.pTotal += (this.ObtenerPuntos(this.pOld));

        this.pOld = this.pMid;
        this.pMulOld = this.pMulMid;

        this.pMid = this.pNew;
        this.pMulMid = this.pMulNew;

        this.pNew = score;

        if (pleno == true) this.pMulNew = 2;
        else this.pMulNew = 0;

        //Sumamos a las puntuaciones segun sus pMul osea si son plenos o semiplenos

        if(this.pMulOld == 2) this.pOld += this.pNew;
        if(this.pMulMid == 2 || this.pMulMid == 1) this.pMid += this.pNew;
        this.AnimarSet();
        this.sceneRef.time.delayedCall(500, ()=>{this.UpdateView()});
    }

    //Este metodo se llama en caso de que la bola derribe algun pin durante el set
    AddScoreToExistinSet(score,semipleno){
        this.pNew += score;

        if(semipleno != true) this.pMulNew = 0;
        else this.pMulNew = 1;

        if(this.pMulOld == 2) this.pOld += score;
        if(this.pMulMid == 2 || this.pMulMid == 1) this.pMid += score;
        this.UpdateView();
    }

    //Metodo cuya funcion es asegurarse de que no afecte el texto en las sumas covirtiendo cualquier cosa que no sea un numero en 0
    ObtenerPuntos(valor) {
        return Number.isFinite(valor) ? valor : 0;
    }
    
    //Metodo para actualizar la parte visual del objeto
    UpdateView(){
        if (this.pTotal > 0) this.textScore.setText(this.pTotal);
        else (this.textScore.setText('-'));
        
        if (this.pOld > 0) this.scoreLastThreeTurns.oldest.setText(this.pOld);
        else this.scoreLastThreeTurns.oldest.setText('-');

        if (this.pMid > 0) this.scoreLastThreeTurns.middle.setText(this.pMid);
        else this.scoreLastThreeTurns.middle.setText('-');

        if (this.pNew > 0) this.scoreLastThreeTurns.newest.setText(this.pNew);
        else this.scoreLastThreeTurns.newest.setText('-');


        //Ahora le cambiamos el color al texto segun si es un pleno (verde) o un semipleno (amarillo) o nada (blanco)
        if(this.pMulOld === 2) this.scoreLastThreeTurns.oldest.setColor("#1dc71d");
        else if (this.pMulOld === 1) this.scoreLastThreeTurns.oldest.setColor("#c9c927");
        else this.scoreLastThreeTurns.oldest.setColor("#ffffff");

        if(this.pMulMid === 2) this.scoreLastThreeTurns.middle.setColor("#1dc71d");
        else if (this.pMulMid === 1) this.scoreLastThreeTurns.middle.setColor("#c9c927");
        else this.scoreLastThreeTurns.middle.setColor("#ffffff");

        if(this.pMulNew === 2) this.scoreLastThreeTurns.newest.setColor("#1dc71d");
        else if (this.pMulNew === 1) this.scoreLastThreeTurns.newest.setColor("#c9c927");
        else this.scoreLastThreeTurns.newest.setColor("#ffffff");


    }

    //Metodo para facilitarme todos los tweens de la caja de texto
    AnimarMovimientoTexto(cajatexto, x, y, callback = null) {

        this.sceneRef.tweens.add({
            targets: cajatexto,
            x: x,
            y: y,
            alpha: 0,
            duration: 500,
            ease: "Power2",
            onComplete: () => {
                if (callback) callback();
            }
        });
    }

    AnimarSet(){
        const oldest = this.scoreLastThreeTurns.oldest;
        const middle = this.scoreLastThreeTurns.middle;
        const newest = this.scoreLastThreeTurns.newest;
        const total = this.textScore;

        this.AnimarMovimientoTexto(oldest,this.posicionesTexto.oldest.x,this.posicionesTexto.oldest.y-50, () => this.RestaurarCajaTexto(oldest));

        this.AnimarMovimientoTexto(middle,this.posicionesTexto.oldest.x,this.posicionesTexto.middle.y, () => this.RestaurarCajaTexto(middle));

        this.AnimarMovimientoTexto(newest,this.posicionesTexto.middle.x,this.posicionesTexto.newest.y, () => this.RestaurarCajaTexto(newest));

        //Este tecnicamente no se mueve pero reciclar es bueno para el medio ambiente
        this.AnimarMovimientoTexto(total,this.posicionesTexto.total.x,this.posicionesTexto.total.y, () => this.RestaurarCajaTexto(total));
    }

    RestaurarCajaTexto(cajatexto){
        if (cajatexto === this.scoreLastThreeTurns.oldest) cajatexto.setPosition(this.posicionesTexto.oldest.x,this.posicionesTexto.oldest.y);
        else if  (cajatexto === this.scoreLastThreeTurns.middle) cajatexto.setPosition(this.posicionesTexto.middle.x,this.posicionesTexto.middle.y);
        else if  (cajatexto === this.scoreLastThreeTurns.newest) cajatexto.setPosition(this.posicionesTexto.newest.x,this.posicionesTexto.newest.y);
        
        this.sceneRef.tweens.add({
            targets: cajatexto,
            alpha: 1,
            duration: 250,
            ease: "Linear"
        }); 
    }


}