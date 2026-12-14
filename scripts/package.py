"""Build the upload ZIP using only the Python standard library."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root = Path(__file__).resolve().parent.parent
with ZipFile(root / 'little-steps-php-bg.zip', 'w', ZIP_DEFLATED) as archive:
    for folder in ('public_html', 'little-steps-private', 'tests', 'server'):
        for path in sorted((root / folder).rglob('*')):
            if not path.is_file():
                continue
            if '__pycache__' in path.parts or path.suffix == '.pyc':
                continue
            if folder == 'little-steps-private' and path.parent.name == 'data' and path.name != 'snapshot.json':
                continue
            archive.write(path, path.relative_to(root))
    archive.write(root / 'README-BG.md', 'README-BG.md')
print('Created little-steps-php-bg.zip')
