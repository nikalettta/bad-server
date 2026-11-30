import { unlink } from 'fs'
import mongoose, { Document } from 'mongoose'
import resolvePublicPath from '../utils/resolvePublicPath'

export interface IFile {
    fileName: string
    originalName: string
}

export interface IProduct extends Document {
    title: string
    image: IFile
    category: string
    description: string
    price: number
}

function removeImage(fileName: string) {
    const filePath = resolvePublicPath(fileName)
    if (!filePath) return

    unlink(filePath, (err) => {
        if (err) console.log(err.message)
    })
}

const cardsSchema = new mongoose.Schema<IProduct>(
    {
        title: {
            type: String,
            unique: true,
            required: [true, 'Поле "title" должно быть заполнено'],
            minlength: [2, 'Минимальная длина поля "title" - 2'],
            maxlength: [30, 'Максимальная длина поля "title" - 30'],
        },
        image: {
            fileName: {
                type: String,
                required: [true, 'Поле "image.fileName" должно быть заполнено'],
            },
            originalName: String,
        },
        category: {
            type: String,
            required: [true, 'Поле "category" должно быть заполнено'],
        },
        description: {
            type: String,
        },
        price: {
            type: Number,
            default: null,
        },
    },
    { versionKey: false }
)

cardsSchema.index({ title: 'text' })

cardsSchema.pre('findOneAndUpdate', async function deleteOldImage() {
    // @ts-ignore
    const updateImage = this.getUpdate().$set?.image
    const docToUpdate = await this.model.findOne(this.getQuery())
    const oldFileName = docToUpdate?.image?.fileName
    if (updateImage && oldFileName && oldFileName !== updateImage.fileName) {
        removeImage(oldFileName)
    }
})

cardsSchema.post('findOneAndDelete', async (doc: IProduct) => {
    if (doc?.image?.fileName) {
        removeImage(doc.image.fileName)
    }
})

export default mongoose.model<IProduct>('product', cardsSchema)
