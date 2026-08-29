import { persistReducer, persistStore, ALL_PERSIST_ACTIONS } from '@menardi/redux-persist';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';

import { gameSlice } from './gameSlice';
import { runStatsSlice } from './runStatsSlice';
import { settingsSlice } from './settingsSlice';
import { statsSlice } from './statsSlice';

const persistedSlicesReducer = combineReducers({
  [gameSlice.name]: gameSlice.reducer,
  [settingsSlice.name]: settingsSlice.reducer,
  [statsSlice.name]: statsSlice.reducer,
});

const persistedReducer = persistReducer({
  key: 'wtp',
  version: 1,
  storage: localStorage,
}, persistedSlicesReducer);

// runStats lives outside the persisted reducer so it always starts fresh on page load
const rootReducer = combineReducers({
  persisted: persistedReducer,
  [runStatsSlice.name]: runStatsSlice.reducer,
});

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) => (
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ALL_PERSIST_ACTIONS,
      },
    })
  ),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
