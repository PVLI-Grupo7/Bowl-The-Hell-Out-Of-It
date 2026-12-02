export default class ScoreBoard extends Phaser.GameObjects.Image{
    constructor(scene, x, y){
        super(scene, x, y, "TablaPuntuacion");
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

        this.textScore = this.sceneRef.add.text(x-3, y-13, '-', { font: "34px Arial", fill: "#dbd3d3" }).setAlign("center").setOrigin(0.5);

        this.scoreLastThreeTurns = {}
        this.scoreLastThreeTurns.oldest = this.sceneRef.add.text(x-57, 40+y, '-', { font: "34px Arial", fill: "#dbd3d3" }).setAlign("center").setOrigin(0.5);
        this.scoreLastThreeTurns.middle = this.sceneRef.add.text(x-3, 40+y, '-', { font: "34px Arial", fill: "#dbd3d3" }).setAlign("center").setOrigin(0.5);
        this.scoreLastThreeTurns.newest = this.sceneRef.add.text(50+x, 40+y, '-', { font: "34px Arial", fill: "#dbd3d3" }).setAlign("center").setOrigin(0.5);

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
    NewSet(score){
        this.pTotal += (this.ObtenerPuntos(this.pOld));

        this.pOld = this.pMid;
        this.pMulOld = this.pMulMid;

        this.pMid = this.pNew;
        this.pMulMid = this.pMulNew;

        this.pNew = score;

        if (score == 10) this.pMulNew = 2;
        else this.pMulNew = 0;

        //Sumamos a las puntuaciones segun sus pMul osea si son plenos o semiplenos

        if(this.pMulOld == 2) this.pOld += this.pNew;
        if(this.pMulMid == 2 || this.pMulMid == 1) this.pMid += this.pNew;
        this.UpdateView();
    }

    //Este metodo se llama en caso de que la bola derribe algun pin durante el set
    AddScoreToExistinSet(score){
        this.pNew += score;

        if(this.pNew != 10) this.pMulNew = 0;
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
        this.textScore.setText(this.pTotal);
        this.scoreLastThreeTurns.oldest.setText(this.pOld);
        this.scoreLastThreeTurns.middle.setText(this.pMid);
        this.scoreLastThreeTurns.newest.setText(this.pNew);

        //Ahora le cambiamos el color al texto segun si es un pleno (verde) o un semipleno (amarillo) o nada (blanco)
        if(this.pMulOld === 2) this.scoreLastThreeTurns.oldest.setColor("#00ff00");
        else if (this.pMulOld === 1) this.scoreLastThreeTurns.oldest.setColor("#ffff00");
        else this.scoreLastThreeTurns.oldest.setColor("#ffffff");

        if(this.pMulMid === 2) this.scoreLastThreeTurns.middle.setColor("#00ff00");
        else if (this.pMulMid === 1) this.scoreLastThreeTurns.middle.setColor("#ffff00");
        else this.scoreLastThreeTurns.middle.setColor("#ffffff");

        if(this.pMulNew === 2) this.scoreLastThreeTurns.newest.setColor("#00ff00");
        else if (this.pMulNew === 1) this.scoreLastThreeTurns.newest.setColor("#ffff00");
        else this.scoreLastThreeTurns.newest.setColor("#ffffff");
    }

}