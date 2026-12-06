from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from ucimlrepo import fetch_ucirepo
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split

import ssl
ssl._create_default_https_context = ssl._create_unverified_context

def load_data():
    banknote = fetch_ucirepo(id=267)
    df = banknote.data.original

    return df


def split_and_save_test_data(df, test_size=0.2):
    """
    pisahkan 20% atau n data dari awal untuk dijadikan unseen test data
    """
    X = df.drop("class", axis=1)
    y = df["class"]

    X_train_full, X_test_unseen, y_train_full, y_test_unseen = train_test_split(
        X, y, test_size=test_size, random_state=42, stratify=y
    )

    test_df = pd.concat([X_test_unseen, y_test_unseen], axis=1)
    test_df.to_csv(f"unseen_test_{int(test_size*100)}_percent.csv", index=False)
    print(f"Data uji 20% berhasil disimpan ke 'unseen_test_20_percent.csv'")

    train_full_df = pd.concat([X_train_full, y_train_full], axis=1)
    return train_full_df


def data_processing(df_train):
    # 1. Cleaning duplicate data HANYA pada 80% data latih
    df_clean = df_train.drop_duplicates()

    X = df_clean.drop("class", axis=1)
    y = df_clean["class"]

    # 2. Standarisasi fitur (StandardScaler)
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X)

    # Kembalikan data yang sudah diskala beserta scaler-nya (untuk nanti dipakai di data uji)
    return X_train_scaled, y, scaler


def knn_modeling(X_train, y_train):
    knn_model = KNeighborsClassifier(n_neighbors=5)
    knn_model.fit(X_train, y_train)
    print("Model KNN berhasil dilatih menggunakan 80% data latih.")
    return knn_model



# di dalam blok if __name__ == "__main__":



if __name__ == "__main__":
    # 1. Muat data asli dari UCI
    df = load_data()

    # 2. Pisahkan 20% data uji di paling awal
    df_train_raw = split_and_save_test_data(df, test_size=0.20)

    # 3. Proses data latih (cleaning & scaling)
    X_train_scaled, y_train, scaler = data_processing(df_train_raw)

    # 4. Latih model KNN
    model = knn_modeling(X_train_scaled, y_train)

    joblib.dump(model, "model.pkl")
    joblib.dump(scaler, "scaler.pkl")
    print("Model dan scaler tersimpan.")
