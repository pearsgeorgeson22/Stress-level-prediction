Place your dataset file here:

  ml-service/data/StressLevelDataset.csv

Expected minimum columns:
- q1 ... q11              # 11 question scores (1–5 scale)
- typing_pattern_score    # 1–5
- age                     # numeric
- occupation              # string, one of: Student, IT Employee, Government Employee, Freelancer, Self Employed, Daily Wages Worker
- label                   # target class label used for training

Then run:
  cd ml-service
  pip install -r requirements.txt
  python train_model.py

