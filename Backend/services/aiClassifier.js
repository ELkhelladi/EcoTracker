const mobilenet = require("@tensorflow-models/mobilenet");
const tf = require('@tensorflow/tfjs');
const sharp = require("sharp");

let model;

async function loadModel() {
  if (!model) {
    console.log("⏳ Chargement du modèle MobileNet...");
    model = await mobilenet.load();
    console.log("✅ Modèle chargé");
  }
}

async function classifyImage(imagePath) {
  try {
    await loadModel();

    const { data } = await sharp(imagePath)
      .resize(224, 224)
      .removeAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const tensor = tf.tensor3d(new Uint8Array(data), [224, 224, 3]);
    const predictions = await model.classify(tensor);
    tensor.dispose();

    return predictions[0].className;
  } catch (err) {
    console.error("❌ Erreur classification:", err.message);
    return "unknown"; // valeur par défaut si le modèle échoue
  }
}

module.exports = classifyImage;