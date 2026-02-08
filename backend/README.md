# PotionMaster Backend

Java console game backend with a lightweight HTTP API for the React UI.

## Run the API server

From the repository root:

```bash
javac -d backend/bin (Get-ChildItem -Path backend/src -Filter *.java -Recurse | ForEach-Object { $_.FullName })
java -cp backend/bin main.PotionMasterServer
```

The API runs at `http://localhost:5050/api`.

## Run the console game

```bash
javac -d backend/bin (Get-ChildItem -Path backend/src -Filter *.java -Recurse | ForEach-Object { $_.FullName })
java -cp backend/bin main.PotionMaster
```
