"""The sharp front of the train for the welcome page: python strip_big.py <hi.png from ai_train_big.py> <train-u.webp as PNG> <out dir>.
Takes the outline from the strip in the lessons, so both fit the same doors. Three pixels per CSS pixel; 1760 CSS pixels long, 640 for phones."""
import sys, numpy as np, cv2
hi, small, out = cv2.imread(sys.argv[1]), cv2.imread(sys.argv[2], -1), sys.argv[3]; h, w = hi.shape[:2]
o = np.dstack([hi, np.clip(cv2.resize(small[..., 3].astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC), 0, 255).astype(np.uint8)])
cv2.imwrite(f"{out}/train-u-big.png", o[:, :5280]); cv2.imwrite(f"{out}/train-u-big-phone.png", o[:, :1920])
