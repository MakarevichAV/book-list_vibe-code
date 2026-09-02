import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Book, BookStatus, CreateBookRequest } from '@shared/types';
import type { StatusFilter } from '../../lib/status';
import * as api from '../../lib/api';

export type RequestState = 'idle' | 'loading' | 'error';

export interface BooksState {
  items: Book[];
  filter: StatusFilter;
  requestState: RequestState;
  error?: string;
}

export const initialState: BooksState = {
  items: [],
  filter: 'all',
  requestState: 'idle',
};

/** Rejection payload that preserves per-field messages from a 400 response. */
export interface AddBookRejection {
  message: string;
  fields?: Record<string, string>;
}

export const fetchBooks = createAsyncThunk('books/fetchBooks', () => api.getBooks());

export const addBook = createAsyncThunk<
  Book,
  CreateBookRequest,
  { rejectValue: AddBookRejection }
>('books/addBook', async (input, { rejectWithValue }) => {
  try {
    return await api.createBook(input);
  } catch (err) {
    if (err instanceof api.ApiRequestError) {
      return rejectWithValue({ message: err.message, fields: err.fields });
    }
    throw err;
  }
});

export const changeStatus = createAsyncThunk(
  'books/changeStatus',
  ({ id, status }: { id: string; status: BookStatus }) => api.updateBookStatus(id, status),
);

const booksSlice = createSlice({
  name: 'books',
  initialState,
  reducers: {
    setFilter(state, action: PayloadAction<StatusFilter>) {
      state.filter = action.payload;
    },
    clearError(state) {
      state.error = undefined;
      if (state.requestState === 'error') state.requestState = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooks.pending, (state) => {
        state.requestState = 'loading';
        state.error = undefined;
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.requestState = 'idle';
        state.items = action.payload;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.requestState = 'error';
        state.error = action.error.message ?? 'Could not load your reading list.';
      })
      .addCase(addBook.pending, (state) => {
        state.requestState = 'loading';
        state.error = undefined;
      })
      .addCase(addBook.fulfilled, (state, action) => {
        state.requestState = 'idle';
        // Newest first (FR-012); a full refetch would re-assert the same order.
        state.items.unshift(action.payload);
      })
      .addCase(addBook.rejected, (state, action) => {
        state.requestState = 'error';
        state.error =
          action.payload?.message ?? action.error.message ?? 'Could not add the book.';
      })
      .addCase(changeStatus.pending, (state) => {
        state.error = undefined;
      })
      .addCase(changeStatus.fulfilled, (state, action) => {
        const index = state.items.findIndex((book) => book.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(changeStatus.rejected, (state, action) => {
        state.requestState = 'error';
        state.error = action.error.message ?? 'Could not update the status.';
      });
  },
});

export const { setFilter, clearError } = booksSlice.actions;
export default booksSlice.reducer;
