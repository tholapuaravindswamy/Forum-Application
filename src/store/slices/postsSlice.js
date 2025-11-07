import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiService } from '../../services/apiService';

export const fetchPosts = createAsyncThunk(
  'posts/fetchPosts',
  async () => {
    const response = await apiService.get('/posts');
    return response.data;
  }
);

export const fetchPostById = createAsyncThunk(
  'posts/fetchPostById',
  async (postId) => {
    const response = await apiService.get(`/posts/${postId}`);
    return response.data;
  }
);

export const fetchCommentsByPostId = createAsyncThunk(
  'posts/fetchCommentsByPostId',
  async (postId) => {
    const response = await apiService.get(`/posts/${postId}/comments`);
    return response.data;
  }
);

const postsSlice = createSlice({
  name: 'posts',
  initialState: {
    items: [],
    currentPost: null,
    comments: [],
    loading: false,
    error: null,
    searchResults: [],
  },
  reducers: {
    searchPosts: (state, action) => {
      const searchTerm = action.payload.toLowerCase();
      if (searchTerm === '') {
        state.searchResults = [];
      } else {
        state.searchResults = state.items.filter(post => 
          post.title.toLowerCase().includes(searchTerm) ||
          post.userName?.toLowerCase().includes(searchTerm)
        );
      }
    },
    clearSearch: (state) => {
      state.searchResults = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Posts
      .addCase(fetchPosts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      // Fetch Post by ID
      .addCase(fetchPostById.fulfilled, (state, action) => {
        state.currentPost = action.payload;
      })
      // Fetch Comments
      .addCase(fetchCommentsByPostId.fulfilled, (state, action) => {
        state.comments = action.payload;
      });
  },
});

export const { searchPosts, clearSearch } = postsSlice.actions;
export default postsSlice.reducer;