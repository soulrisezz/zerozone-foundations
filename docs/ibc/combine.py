"""Build extended editions by inserting the IBC paper before the unchanged manuscript."""
import pymupdf as fitz
import sys,hashlib,shutil,json
from pathlib import Path
def merge(original,analysis,out,ko=False):
    d=fitz.open(original)
    p=fitz.open(analysis)
    n=len(p)
    orig_toc=d.get_toc()
    ibc_toc=p.get_toc()
    d.insert_pdf(p,start_at=0,links=False)
    for i,pg in enumerate(p):
        page=d[i]
        for ll in pg.get_links():
            if ll['kind']==fitz.LINK_URI:
                page.insert_link({'kind':fitz.LINK_URI,'from':ll['from'],'uri':ll['uri']})
            elif ll.get('page',-1)>=0:
                page.insert_link({'kind':fitz.LINK_GOTO,'from':ll['from'],'page':ll['page'],'to':fitz.Point(0,0)})
            else:raise ValueError(str(ll))
    outline=[[1,'정보기반복잡도 분석과 증명' if ko else 'Information-based complexity',1]]
    outline.extend([[a+1,b,c] for a,b,c in ibc_toc if c>0])
    outline.append([1,'원문 전체' if ko else 'Original manuscript',1+n])
    outline.extend([[a+1,b,c+n] for a,b,c in orig_toc if c>0])
    d.set_toc(outline,collapse=1)
    d.set_page_labels([{'startpage':0,'prefix':'IBC-','style':'D','firstpagenum':1},{'startpage':n,'prefix':'','style':'D','firstpagenum':1}])
    d.set_metadata({'title':p.metadata.get('title','')+' | ZEROZONE','subject':'Information-based complexity | Extended edition | 2026-12-16','author':'Yun Jong Seok','keywords':'IBC, optimal recovery, information-based complexity, ZEROZONE','producer':'Tectonic and PyMuPDF','creationDate':"D:20261216000000+09'00'",'modDate':"D:20261216000000+09'00'"})
    d.save(out,garbage=0,deflate=True)
    p.close();d.close()
def digest(path):return hashlib.sha256(Path(path).read_bytes()).hexdigest()
if __name__=='__main__':
    home=Path(__file__).resolve().parent
    items=json.loads((home/'catalog.json').read_text(encoding='utf-8'))['files']
    for row in items:
        original=(home/row["original"]).resolve()
        article=home/'src'/(row['id']+'.pdf')
        assert digest(original)==row['original_sha256'],original
        out=home/row['pdf']
        out.parent.mkdir(exist_ok=True)
        merge(original,article,out,row['language']=='ko')
        print(out.name,digest(out))
