"""Fetch the MNI152 template and Desikan-Killiany atlas from the nilearn and abagen packages into dl/."""
import glob
import subprocess
import sys
import zipfile

for name in ["nilearn==0.14.1", "abagen==0.1.3"]:
    subprocess.run([sys.executable, "-m", "pip", "download", "--no-deps", "-d", "dl", name], check=True)
    short = name.split("==")[0]
    with zipfile.ZipFile(glob.glob(f"dl/{short}-*.whl")[0]) as wheel:
        wheel.extractall(f"dl/x_{short}")
