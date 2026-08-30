import { Schema, model } from 'mongoose';
import { STATUS_VALUES, type Book, type BookStatus } from '@shared/types';
import { MAX_LEN } from '../lib/validation';

/** Fields as stored in MongoDB (before serialization to the `Book` wire shape). */
interface BookDbFields {
  title: string;
  author: string;
  status: BookStatus;
  createdAt: Date;
  updatedAt: Date;
}

const bookSchema = new Schema<BookDbFields>(
  {
    title: { type: String, required: true, trim: true, maxlength: MAX_LEN },
    author: { type: String, required: true, trim: true, maxlength: MAX_LEN },
    status: {
      type: String,
      enum: STATUS_VALUES,
      default: 'want_to_read',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      versionKey: false,
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = String(ret._id);
        delete ret._id;
        return ret;
      },
    },
  },
);

// Supports the newest-first list query and the status-filtered variant.
bookSchema.index({ createdAt: -1 });
bookSchema.index({ status: 1, createdAt: -1 });

export const BookModel = model<BookDbFields>('Book', bookSchema);

/** Minimal shape needed to serialize; satisfied by a hydrated document or a lean row. */
interface SerializableBook {
  _id: unknown;
  title: string;
  author: string;
  status: BookStatus;
  createdAt: Date;
  updatedAt: Date;
}

/** Convert a stored document to the `Book` wire shape (ISO date strings, `id`). */
export function serializeBook(doc: SerializableBook): Book {
  return {
    id: String(doc._id),
    title: doc.title,
    author: doc.author,
    status: doc.status,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}
