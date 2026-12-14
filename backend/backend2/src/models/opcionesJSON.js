// Todas las respuestas exponen "id" (compatible con el frontend) en lugar de "_id".
module.exports = {
    virtuals: true,
    versionKey: false,
    transform: (doc, ret) => {
        ret.id = String(ret._id);
        delete ret._id;
        return ret;
    }
};
