const upload = document.getElementById("upload");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let img = new Image();
let brightness = 0;
let contrast = 0;
let rotation = 0;
let flipped = false;

upload.addEventListener("change", function(e){
    const reader = new FileReader();
    reader.onload = function(){
        img.src = reader.result;
    }
    reader.readAsDataURL(e.target.files[0]);
});

img.onload = function(){
    canvas.width = img.width;
    canvas.height = img.height;
    drawImage();
};

function drawImage() {
    ctx.save();
    ctx.clearRect(0,0,canvas.width,canvas.height);

    ctx.translate(canvas.width/2, canvas.height/2);
    ctx.rotate(rotation * Math.PI/180);
    ctx.scale(flipped ? -1 : 1, 1);

    ctx.drawImage(img, -img.width/2, -img.height/2);

    ctx.restore();

    applyAdjustments();
}

function applyAdjustments(){
    let imageData = ctx.getImageData(0,0,canvas.width,canvas.height);
    let data = imageData.data;

    for(let i=0;i<data.length;i+=4){
        data[i] += brightness;
        data[i+1] += brightness;
        data[i+2] += brightness;

        data[i] = ((data[i]-128)*(contrast/100+1)+128);
        data[i+1] = ((data[i+1]-128)*(contrast/100+1)+128);
        data[i+2] = ((data[i+2]-128)*(contrast/100+1)+128);
    }

    ctx.putImageData(imageData,0,0);
}

document.getElementById("brightness").oninput = function(){
    brightness = parseInt(this.value);
    drawImage();
}

document.getElementById("contrast").oninput = function(){
    contrast = parseInt(this.value);
    drawImage();
}

function applyGray(){
    contrast = 0;
    brightness = 0;
    drawImage();
    let imageData = ctx.getImageData(0,0,canvas.width,canvas.height);
    let data = imageData.data;

    for(let i=0;i<data.length;i+=4){
        let avg = (data[i]+data[i+1]+data[i+2])/3;
        data[i]=data[i+1]=data[i+2]=avg;
    }
    ctx.putImageData(imageData,0,0);
}

function applySepia(){
    drawImage();
    let imageData = ctx.getImageData(0,0,canvas.width,canvas.height);
    let data = imageData.data;

    for(let i=0;i<data.length;i+=4){
        let r=data[i], g=data[i+1], b=data[i+2];
        data[i]=0.393*r+0.769*g+0.189*b;
        data[i+1]=0.349*r+0.686*g+0.168*b;
        data[i+2]=0.272*r+0.534*g+0.131*b;
    }
    ctx.putImageData(imageData,0,0);
}

function rotate(){
    rotation += 90;
    drawImage();
}

function flip(){
    flipped = !flipped;
    drawImage();
}

function addText(){
    let text = document.getElementById("textInput").value;
    ctx.font = "30px Arial";
    ctx.fillStyle = "red";
    ctx.fillText(text, 50, 50);
}

function download(){
    let link = document.createElement("a");
    link.download = "edited.png";
    link.href = canvas.toDataURL();
    link.click();
}

function reset(){
    brightness = 0;
    contrast = 0;
    rotation = 0;
    flipped = false;
    drawImage();
}