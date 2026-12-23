const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const rooms = new Map();

const CASES = [
  {
    id:'glass-garden', title:'유리정원의 마지막 만찬', genre:'저택 미스터리',
    place:'헤리티지 저택 · 유리 온실과 지하 와인 셀러',
    victim:'문태준 — 희귀 와인 컬렉터이자 헤리티지 저택의 소유주',
    opening:'폭우가 쏟아지는 밤, 문태준이 만찬 도중 자신의 서재에서 숨진 채 발견됐다. 저택의 출입문은 안에서 잠겨 있었고, 마지막 만찬에 초대된 네 사람 모두 사건 직전 피해자와 단둘이 이야기할 기회가 있었다.',
    summary:'사라진 셀러 장부, 바뀐 유언장, 그리고 마지막으로 비워진 와인 잔. 네 사람은 모두 문태준에게 숨기는 것이 있다.',
    facts:['저택은 폭우로 외부와 단절됐다.','피해자는 오후 9시 30분 이전에 사망한 것으로 추정된다.','사건 직전 네 사람 모두 지하층 또는 서재 근처에서 목격됐다.'],
    places:['서재','와인 셀러','만찬장','유리 온실','경비실'],
    killer:2,
    twists:['피해자의 손목시계가 실제 사망 시각보다 18분 늦게 멈춰 있었다.','셀러 출입 기록 한 줄이 사건 직후 삭제된 흔적이 발견됐다.','피해자는 만찬 전 네 사람 중 한 명에게 장부 원본을 돌려달라는 메시지를 보냈다.','정전이 일어난 시간에 저택 안쪽 문 하나가 열렸다.'],
    suspects:[
      {name:'한예린',title:'수석 소믈리에',bio:'피해자의 개인 컬렉션을 관리해 온 소믈리에. 마지막 만찬의 와인을 직접 골랐다.',motive:'최근 피해자에게 해고 통보를 받았다는 소문이 있다.',secret:'고가의 와인 한 병을 실수로 깨뜨린 뒤 라벨을 바꿔 사고를 숨겼다.',alibi:'사건 시각에는 만찬장 주방에서 잔을 정리하고 있었다고 주장한다.',goal:'라벨 교체 사실을 숨기되, 자신이 살인범으로 몰리지 않도록 하라.',clue:'피해자의 개인 메모에 적힌 와인 코드와 당신이 바꿔 붙인 라벨 번호가 다르다.'},
      {name:'서준호',title:'가문 전담 변호사',bio:'문태준 일가의 유산과 신탁을 10년 넘게 관리해 온 변호사.',motive:'피해자가 유언장을 다시 작성한다는 사실을 알고 있었다.',secret:'기존 유언장 초안을 몰래 가져와 보관하고 있다. 그 안에는 당신에게 불리한 조항이 있다.',alibi:'사건 시각에는 서재에서 통화 중이었다고 진술한다.',goal:'유언장 초안이 공개되지 않도록 하고, 다른 사람의 비밀을 확보하라.',clue:'서재 전화기의 최근 발신 기록은 9시 12분에 끝나 있다.'},
      {name:'강도윤',title:'지하 셀러 관리자',bio:'저택 지하 와인 셀러와 보안 출입을 총괄한다. 저택의 구조를 가장 잘 안다.',motive:'피해자가 희귀 와인 반출 장부의 조작을 알아차렸다.',secret:'당신은 범인이다. 장부 조작과 와인 반출을 들킨 뒤 피해자와 다투었고, 지하 통로를 이용해 현장을 빠져나왔다.',alibi:'사건 당시 셀러의 온도 경보를 확인하느라 지하에 있었다고 말하라.',goal:'장부 원본과 지하 통로의 흔적을 감추고, 다른 세 사람의 비밀을 이용해 의심을 돌려라.',clue:'지하 통로의 비상 열쇠는 당신만이 위치를 알고 있다.'},
      {name:'임세라',title:'탐사 전문 기자',bio:'문태준의 와인 사업과 저택의 비자금 의혹을 취재해 온 기자.',motive:'피해자와 단독 인터뷰를 약속했지만 마지막 순간 거절당했다.',secret:'사건 전날 피해자의 목소리가 담긴 녹음 파일을 확보했다. 출처를 보호하려고 파일을 숨겼다.',alibi:'사건 시각에는 유리 온실에서 통화를 하고 있었다고 주장한다.',goal:'녹음 파일의 출처를 지키면서 결정적인 정보를 가장 유리한 순간에 공개하라.',clue:'녹음 파일에는 “장부는 셀러가 아니라 통로 쪽에 있다”는 말이 담겨 있다.'}
    ],
    clues:[
      {id:'g1',place:'서재',title:'찢긴 유언장 초안',text:'유언장 초안의 마지막 장이 찢겨 나갔다. 종이 가장자리에 푸른 잉크가 묻어 있다.',suspect:1},
      {id:'g2',place:'와인 셀러',title:'삭제된 출입 기록',text:'사건 직전 21시 17분, 셀러 출입 카드가 한 차례 사용됐다. 사용자 이름은 지워졌지만 관리자 카드 번호와 일치한다.',suspect:2},
      {id:'g3',place:'와인 셀러',title:'석회 가루가 묻은 장갑',text:'선반 뒤에서 발견된 장갑 안쪽에 지하 비상 통로의 석회 가루가 묻어 있다.',suspect:2},
      {id:'g4',place:'만찬장',title:'교체된 와인 라벨',text:'피해자 잔 옆의 병은 라벨과 병목 봉인이 서로 다른 빈티지를 가리킨다.',suspect:0},
      {id:'g5',place:'유리 온실',title:'젖은 구두 자국',text:'온실 바닥의 흙 자국은 정원에서 안쪽으로 이어지지 않고, 지하 계단 방향으로 향한다.',suspect:2},
      {id:'g6',place:'경비실',title:'수동 정전 기록',text:'정전은 자동 사고가 아니라 셀러 관리자 권한으로 수동 실행됐다.',suspect:2},
      {id:'g7',place:'서재',title:'녹음된 마지막 통화',text:'피해자는 통화에서 “오늘 밤 장부 원본을 확인하겠다”고 말했다. 통화 상대의 이름은 삭제돼 있다.',suspect:null},
      {id:'g8',place:'만찬장',title:'깨진 잔의 위치',text:'잔 파편은 테이블 아래가 아니라 문 바깥 복도에서 발견됐다. 누군가 잔을 옮긴 흔적이다.',suspect:null}
    ]
  },
  {
    id:'velvet-stage', title:'커튼콜은 끝나지 않았다', genre:'백스테이지 스릴러',
    place:'아르덴 극장 · 무대 뒤편과 의상실',
    victim:'차민석 — 공연을 앞둔 화제작의 연출가',
    opening:'초연을 앞둔 밤, 연출가 차민석이 무대 뒤 분장실에서 쓰러진 채 발견됐다. 객석에는 관객이 없었고, 극장 문은 잠겨 있었다. 무대의 마지막 장면은 누군가에 의해 바뀌어 있었다.',
    summary:'바뀐 대본, 사라진 계약서, 무대 위에 남은 한 송이 흰 꽃. 네 사람은 각자 공연이 끝나면 잃게 될 것이 있다.',
    facts:['극장 내부 조명은 22시 05분에 일제히 꺼졌다.','피해자는 초연 직전 새로운 캐스팅 변경을 발표하려 했다.','무대 뒤편 출입은 네 사람의 출입증으로만 가능했다.'],
    places:['분장실','무대 뒤편','의상실','조명실','매표소 사무실'],
    killer:1,
    twists:['최종 대본에는 누군가의 대사가 통째로 삭제돼 있었다.','정전 시간에 조명실 콘솔이 원격으로 작동했다.','피해자의 책상에서 공연 수익 배분 계약서가 발견됐다.','무대 바닥의 흰 꽃은 공연 소품 창고에 있던 것이 아니었다.'],
    suspects:[
      {name:'윤서아',title:'주연 배우',bio:'이번 작품의 주연으로 캐스팅됐지만 초연 직전 하차 통보를 받았다.',motive:'배역을 빼앗긴 데 대한 분노가 컸다.',secret:'피해자와 몰래 계약을 맺고 있었으며, 계약서가 공개되면 경력이 끝날 수 있다.',alibi:'사건 시각에는 분장실에서 대기했다고 말한다.',goal:'계약서의 존재를 감추고 하차 통보의 진짜 이유를 밝혀라.',clue:'피해자의 책상 서랍에 당신의 서명이 있는 계약서 사본이 있다.'},
      {name:'박태오',title:'무대 감독',bio:'극장의 무대 전환과 조명 큐를 모두 관리하는 무대 감독.',motive:'피해자가 공연 사고의 책임을 당신에게 떠넘기려 했다.',secret:'당신은 범인이다. 피해자가 조명 사고와 예산 횡령을 폭로하겠다고 하자 무대 뒤에서 충돌했고, 정전 기록을 조작했다.',alibi:'사건 당시 조명실에서 큐시트를 확인하고 있었다고 말하라.',goal:'조명실 기록을 숨기고, 배우와 제작자의 갈등을 키워라.',clue:'조명 콘솔의 관리자 암호는 당신의 개인 메모에 적혀 있다.'},
      {name:'고은채',title:'제작자',bio:'공연 투자금과 배우 계약을 총괄하는 제작자. 초연이 무산되면 큰 빚을 진다.',motive:'피해자가 공연 수익 배분을 다시 협상하려 했다.',secret:'투자금을 일부 다른 프로젝트에 사용했다. 이를 아는 사람은 피해자뿐이라고 생각한다.',alibi:'매표소 사무실에서 투자자와 통화했다고 주장한다.',goal:'자금 사용 내역을 감추고, 다른 사람의 계약 문제를 밝혀라.',clue:'매표소 사무실 컴퓨터에 공연 예산 파일이 최근 수정된 기록이 있다.'},
      {name:'정하림',title:'의상 디자이너',bio:'이번 공연의 의상과 무대 소품을 직접 제작했다. 피해자와 오랜 동료였다.',motive:'피해자가 당신의 디자인을 다른 사람 이름으로 발표하려 했다.',secret:'공연의 마지막 장면에 숨겨진 메시지를 넣었다. 피해자는 그 의미를 알고 있었다.',alibi:'사건 시각에는 의상실에서 마지막 의상을 수선하고 있었다.',goal:'디자인 도용 사실을 밝히되, 숨겨진 메시지의 의미를 먼저 해석하라.',clue:'흰 꽃의 줄기에는 극장 소품실에서 쓰지 않는 은색 실이 감겨 있다.'}
    ],
    clues:[
      {id:'v1',place:'분장실',title:'바뀐 대본 한 장',text:'마지막 장면의 대사가 펜으로 지워졌다. 지운 흔적 위에는 무대 감독의 큐 번호가 적혀 있다.',suspect:1},
      {id:'v2',place:'무대 뒤편',title:'깨진 무전기',text:'피해자 근처에서 무전기가 발견됐다. 마지막 송신은 무대 감독 채널로 연결돼 있다.',suspect:1},
      {id:'v3',place:'조명실',title:'수동 정전 명령',text:'22시 05분 정전은 자동 타이머가 아니라 관리자 계정으로 실행됐다.',suspect:1},
      {id:'v4',place:'의상실',title:'은색 실이 감긴 꽃',text:'사건 현장의 흰 꽃에 의상실에서만 쓰는 은색 실이 감겨 있다.',suspect:3},
      {id:'v5',place:'매표소 사무실',title:'이중으로 작성된 예산표',text:'같은 날짜의 공연 예산표가 두 개다. 한 파일은 제작자 계정으로 수정됐다.',suspect:2},
      {id:'v6',place:'분장실',title:'계약서의 찢긴 서명',text:'배우의 이름이 적힌 계약서 한 장이 찢겨 있다. 서명은 배우의 것이 맞다.',suspect:0},
      {id:'v7',place:'무대 뒤편',title:'무대 바닥의 분필 자국',text:'사건 시각 직후 무대 감독만 아는 전환 위치에 분필 표시가 새로 그어졌다.',suspect:1},
      {id:'v8',place:'조명실',title:'꺼지지 않은 보조등',text:'정전 중에도 무대 뒤 보조등 하나는 켜져 있었다. 누군가 현장을 볼 수 있었다.',suspect:null}
    ]
  },
  {
    id:'night-express', title:'0시 17분, 사라진 객실 열쇠', genre:'밀실 추리',
    place:'노스라인 야간열차 · 1등 침대칸',
    victim:'오재민 — 물류 기업 대표',
    opening:'국경을 향해 달리던 야간열차에서 오재민이 객실 안에서 숨진 채 발견됐다. 창문은 잠겨 있고 복도에는 아무도 없었다. 네 명의 동승객은 모두 자신이 객실에 들어간 적이 없다고 말한다.',
    summary:'끊긴 열차 기록, 바뀐 객실 열쇠, 그리고 도착 전 반드시 사라져야 하는 서류. 열차가 종착역에 닿기 전 진실을 밝혀야 한다.',
    facts:['열차는 폭설로 중간역에 정차하지 않았다.','피해자의 객실 문은 안쪽 잠금 상태로 발견됐다.','사망 추정 시각은 23시 50분에서 0시 20분 사이다.'],
    places:['1등 객실','승무원실','식당칸','수하물칸','연결 통로'],
    killer:3,
    twists:['객실 열쇠 복제 기록이 승무원실에서 발견됐다.','열차 운행 기록 중 11분이 통째로 비어 있다.','피해자의 가방에는 서류 대신 빈 봉투만 남아 있다.','종착역 도착 전 누군가 비상 정차 장치를 만졌다.'],
    suspects:[
      {name:'임소희',title:'개인 비서',bio:'오재민과 7년간 일한 비서. 그의 일정과 문서 보관 위치를 모두 알고 있다.',motive:'최근 해고 통보를 받았고 퇴직금도 받지 못했다.',secret:'피해자의 비밀 계좌 목록을 복사해 두었다.',alibi:'사건 시각에는 식당칸에서 차를 마셨다고 주장한다.',goal:'계좌 목록을 지키고, 해고 통보의 배경을 밝혀라.',clue:'피해자의 서류 가방에 있던 봉투는 최근 한 번 열렸다가 다시 봉인됐다.'},
      {name:'김태수',title:'열차 차장',bio:'노스라인 야간열차의 책임 차장. 열차 내부 구역과 출입 절차를 관리한다.',motive:'피해자가 과거 열차 사고의 책임을 당신에게 묻겠다고 했다.',secret:'당신은 당시 사고 기록 일부를 수정했다. 이번 사건과 직접 관련은 없지만 밝혀지면 곤란하다.',alibi:'승무원실에서 운행 기록을 확인하고 있었다.',goal:'과거 기록 조작을 숨기면서 운행 기록의 공백을 설명하라.',clue:'운행 기록이 비어 있는 11분 동안 열차의 속도는 변하지 않았다.'},
      {name:'장현우',title:'동승 의사',bio:'우연히 같은 열차에 탑승한 응급의학과 의사. 피해자와 과거 사업 관계가 있었다.',motive:'피해자가 의료 물류 사업의 비리를 폭로하겠다고 위협했다.',secret:'피해자에게 진통제를 처방한 적이 있지만 처방 기록을 남기지 않았다.',alibi:'사건 시각에는 객실에서 잠들어 있었다.',goal:'약품 기록이 공개되지 않게 하고, 피해자의 마지막 상태를 설명하라.',clue:'피해자의 손끝에는 약품 포장지에서 나온 은박 조각이 붙어 있다.'},
      {name:'문성진',title:'공동 창업자',bio:'오재민과 회사를 함께 세운 동업자. 최근 지분 분쟁으로 관계가 틀어졌다.',motive:'피해자가 회사를 넘기고 당신을 배제하려 했다.',secret:'당신은 범인이다. 회계 장부와 불법 운송 기록이 든 원본을 빼앗으려 객실에 들어갔고, 열쇠 복제 흔적을 남겼다.',alibi:'사건 시각에는 수하물칸에서 짐을 찾고 있었다고 말하라.',goal:'원본 장부를 회수하고, 의사와 차장의 과거 비리를 이용해 수사를 흐려라.',clue:'복제 객실 열쇠의 금속 가루가 당신의 여행 가방 안쪽에서 발견됐다.'}
    ],
    clues:[
      {id:'n1',place:'1등 객실',title:'안쪽에서 잠긴 문',text:'문은 안쪽 잠금 상태였지만 잠금 장치에는 얇은 금속 도구를 넣은 흔적이 남아 있다.',suspect:3},
      {id:'n2',place:'승무원실',title:'복제 열쇠 기록',text:'객실 열쇠 복제 기록이 삭제됐지만, 금속 가공 장치의 사용 흔적은 남아 있다.',suspect:3},
      {id:'n3',place:'수하물칸',title:'여행 가방 속 금속 가루',text:'한 가방의 안감에서 객실 열쇠와 같은 합금의 미세한 금속 가루가 발견됐다.',suspect:3},
      {id:'n4',place:'식당칸',title:'약품 포장지 조각',text:'쓰레기통에서 처방 기록이 없는 진통제 포장지가 발견됐다.',suspect:2},
      {id:'n5',place:'승무원실',title:'기록이 끊긴 11분',text:'운행 기록은 수동으로 삭제됐다. 수정 계정은 차장의 개인 계정이다.',suspect:1},
      {id:'n6',place:'연결 통로',title:'서류 봉투의 봉인',text:'피해자의 봉투는 칼이 아닌 열로 다시 봉인됐다. 사무용 열봉합기는 수하물칸에 있다.',suspect:3},
      {id:'n7',place:'1등 객실',title:'뒤집힌 손목시계',text:'피해자의 시계는 충격으로 멈춘 것이 아니라 누군가 손으로 시간을 맞춘 흔적이 있다.',suspect:null},
      {id:'n8',place:'수하물칸',title:'빈 서류 케이스',text:'빈 케이스 안쪽에 문서가 빠져나간 눌림 자국이 남아 있다.',suspect:null}
    ]
  }
];

function uid(){return crypto.randomBytes(5).toString('hex').toUpperCase()}
function send(res,status,obj){res.writeHead(status,{'content-type':'application/json; charset=utf-8','access-control-allow-origin':'*'});res.end(JSON.stringify(obj))}
function readBody(req){return new Promise((resolve,reject)=>{let raw='';req.on('data',c=>raw+=c);req.on('end',()=>{try{resolve(JSON.parse(raw||'{}'))}catch(e){reject(e)}})})}
function ensureRoomCollections(r){
  if(!Array.isArray(r.feed))r.feed=[];
  if(!Array.isArray(r.chat))r.chat=[];
  if(!Array.isArray(r.players))r.players=[];
  if(!Array.isArray(r.requests))r.requests=[];
  if(!r.votes||typeof r.votes!=='object')r.votes={};
}
function add(r,text,kind='event'){ensureRoomCollections(r);r.feed.unshift({id:uid(),time:new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'}),text,kind});r.feed=r.feed.slice(0,100)}
function stopPhaseTimer(r){if(r.phaseTimer)clearTimeout(r.phaseTimer);r.phaseTimer=null;r.phaseEndsAt=null}
function processPhaseDeadline(r){
  if(!r||!r.phaseEndsAt)return false;
  if(Date.now()<r.phaseEndsAt){
    if(r.phaseTimer)clearTimeout(r.phaseTimer);
    r.phaseTimer=setTimeout(()=>processPhaseDeadline(r),Math.max(25,r.phaseEndsAt-Date.now()+25));
    return false;
  }
  const expiredPhase=r.phase;
  if(r.phaseTimer)clearTimeout(r.phaseTimer);
  r.phaseTimer=null;r.phaseEndsAt=null;
  if(expiredPhase==='play'){
    const late=r.players.filter(x=>!x.acted);
    late.forEach(p=>{
      p.acted=true;p.intent='';p.lastAction='timeout';p.lastActionRound=r.round;
      p.missedTurns=(p.missedTurns||0)+1;p.suspicion=(p.suspicion||0)+2;
      add(r,p.name+'이(가) 행동 시간을 넘겼습니다. 무행동 패널티로 의심도 +2가 적용됐습니다.','penalty');
    });
    add(r,'행동 시간이 종료되어 자동으로 토론 단계로 넘어갑니다.','major');
    advanceRound(r);return true;
  }
  if(expiredPhase==='talk'){
    add(r,'토론 시간이 종료됐습니다. 다음 라운드로 진행합니다.','major');
    advanceRound(r);return true;
  }
  if(expiredPhase==='vote'){
    for(const p of r.players)if(r.votes[p.id]===undefined){
      const target=r.players.filter(x=>x.id!==p.id).sort((a,b)=>b.suspicion-a.suspicion)[0];
      if(target)r.votes[p.id]=target.characterIndex;
    }
    add(r,'투표 시간이 종료되어 미투표 인물의 선택을 자동 처리했습니다.','major');
    finishVote(r);return true;
  }
  return false;
}
function startPhaseTimer(r,seconds){
  stopPhaseTimer(r);r.phaseDuration=seconds;r.phaseEndsAt=Date.now()+seconds*1000;
  r.phaseTimer=setTimeout(()=>processPhaseDeadline(r),seconds*1000+25);
}
function startActionWindow(r){startPhaseTimer(r,120)}
function botDiscussion(r){r.players.filter(p=>p.bot).forEach((p,i)=>setTimeout(()=>{if(r.phase!=='talk')return;const target=r.players.filter(x=>x.id!==p.id).sort((a,b)=>b.suspicion-a.suspicion)[0];const lines=p.isCulprit?['지금 나온 단서만으로 누군가를 단정하면 안 됩니다. 다른 사람의 비밀도 확인해야죠.','저는 사건 당시 제 업무를 보고 있었습니다. 그 사실만으로 범인이라 할 수는 없죠.','누군가 일부러 제 동선을 이상하게 보이게 만들고 있는 것 같습니다.']:[target?target.characterName+'의 알리바이와 방금 공개된 기록이 맞지 않습니다.':'각자 가진 단서를 공유해 봅시다.','증거를 혼자 가지고 있으면 의미가 없습니다. 공개할 건 공개해야 합니다.','피해자와 갈등이 있었던 건 저만이 아닙니다. 각자 숨기는 걸 말해 보세요.'];const msg=lines[(r.round+i)%lines.length];r.chat.push({id:uid(),name:p.name,msg,time:new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})});add(r,p.name+': '+msg,'chat')},1500+i*2500))}
function botReply(r,msg){if(!r.solo)return;const bots=r.players.filter(p=>p.bot);if(!bots.length)return;const bot=bots[Math.floor(Math.random()*bots.length)];setTimeout(()=>{if(!['play','talk','vote'].includes(r.phase))return;const reply=/(범인|의심|누구|누가)/.test(msg)?(bot.isCulprit?'지금 한 사람을 몰아가는 건 위험합니다. 저보다 다른 사람들의 동선을 먼저 확인하시죠.':'저는 다른 사람들의 알리바이도 다시 확인할 필요가 있다고 봅니다.'):'그 말도 일리가 있습니다. 제가 가진 단서와 대조해 보겠습니다.';r.chat.push({id:uid(),name:bot.name,msg:reply,time:new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})});add(r,bot.name+': '+reply,'chat')},1200)}
function shuffle(a){const x=a.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x}
function getPlayer(r,pid){return r.players.find(p=>p.id===pid)}
function getCasePublic(c){return {id:c.id,title:c.title,genre:c.genre,place:c.place,victim:c.victim,opening:c.opening,summary:c.summary,facts:c.facts,places:c.places,suspects:c.suspects.map((s,i)=>({index:i,name:s.name,title:s.title,bio:s.bio,motive:s.motive}))}}
function makeClueCopy(clue,owner){return {id:uid(),sourceId:clue.id,title:clue.title,text:clue.text,place:clue.place,suspect:clue.suspect,owner}}
function addEvidence(r,p,clue,source='search'){const item=makeClueCopy(clue,p.name);p.evidence.push(item);r.discovered.push(clue.id);return item}
function myRequests(r,pid){return r.requests.filter(x=>x.status==='pending'&&x.to===pid).map(x=>requestPublic(r,x))}
function requestPublic(r,x){return {...x,fromName:getPlayer(r,x.from)?.name||'알 수 없음',toName:getPlayer(r,x.to)?.name||'알 수 없음',evidenceTitle:x.evidenceTitle||null}}
function answerBotRequest(r,req){
  const bot=getPlayer(r,req.to);if(!bot||!bot.bot)return;
  if(req.type==='question'){
    const answers=['그 시간에는 제 자리에서 움직이지 않았습니다. 당신이 가진 증거를 먼저 보여주시죠.','피해자와 다툰 것은 사실이지만, 마지막으로 본 건 만찬 전입니다.','그 질문에 답할 이유는 없군요. 다만 제 알리바이는 확인할 수 있습니다.'];
    req.status='answered';req.answer=answers[(r.round+bot.characterIndex)%answers.length];req.choice='회피';add(r,bot.name+'이(가) 질문에 답했습니다: '+req.answer,'reply');
  }else if(req.type==='trade'){
    const accept=(r.round+bot.characterIndex)%3!==0;req.status=accept?'accepted':'declined';
    if(accept){const source=bot.evidence[0];if(source){const received={...source,id:uid(),owner:getPlayer(r,req.from).name};getPlayer(r,req.from).evidence.push(received)}add(r,bot.name+'이(가) 비밀 거래를 수락했습니다. 단서 일부가 공유됐습니다.','deal')}
    else add(r,bot.name+'이(가) 비밀 거래를 거절했습니다.','reply');
  }
}
function createRequest(r,from,to,type,prompt,evidence){
  const req={id:uid(),from,to,type,prompt,status:'pending',round:r.round,createdAt:Date.now(),evidenceId:evidence?.id||null,evidenceTitle:evidence?.title||null};
  r.requests.unshift(req);
  const target=getPlayer(r,to);
  add(r,getPlayer(r,from).name+'이(가) '+target.name+'에게 '+(type==='question'?'공개 질문을 보냈습니다.':'비밀 거래를 제안했습니다.'),type==='trade'?'deal':'question');
  if(target.bot)answerBotRequest(r,req);
  return req;
}
function startGame(r){
  stopPhaseTimer(r);const c=CASES[Math.floor(Math.random()*CASES.length)];r.case=c;r.phase='play';r.round=1;r.discovered=[];r.publicEvidence=[];r.rumors=[];r.requests=[];r.chat=[];r.votes={};r.result=null;
  const ordered=shuffle(r.players);
  ordered.forEach((p,i)=>{p.characterIndex=i;p.acted=false;p.intent='';p.lastAction='';p.lastActionRound=0;p.suspicion=0;p.evidence=[];p.rumorUsed=false;p.accuseUsed=false;p.sabotageUsed=false;p.defenseUsed=false;p.betrayUsed=false;p.plantUsed=false;p.secret=c.suspects[i].secret;p.motive=c.suspects[i].motive;p.alibi=c.suspects[i].alibi;p.goal=c.suspects[i].goal;p.startingClue=c.suspects[i].clue;p.evidence=[{id:uid(),sourceId:'personal-'+i,title:'개인 기록에서 찾은 단서',text:p.startingClue,place:'개인 소지품',suspect:null,owner:p.name}];p.isCulprit=i===c.killer;p.roleTitle=c.suspects[i].title;p.characterName=c.suspects[i].name;});
  add(r,'사건 발생 — '+c.title+' / '+c.place,'major');add(r,c.opening,'story');add(r,'네 사람 모두 용의자입니다. 각자 자신의 역할과 숨겨진 비밀을 지키며 살아남으세요.','major');add(r,'각 라운드 행동 2분 · 자유 토론 4분. 시간이 끝나면 다음 단계로 자동 진행됩니다.','thinking');
  botTurn(r);startActionWindow(r);
}
function botTurn(r){
  if(r.phase!=='play')return;
  for(const p of r.players.filter(x=>x.bot&&!x.acted)){
    const round=r.round, human=r.players.find(x=>!x.bot);
    if(round===2&&human&&p.characterIndex===0){createRequest(r,p.id,human.id,'question','사건 당시 어디에 있었습니까? 진술에 모순이 있다는 제보를 받았습니다.');}
    if(round===3&&human&&p.characterIndex===1&&!p.rumorUsed){p.rumorUsed=true;const target=r.players.find(x=>x.id===human.id);target.suspicion+=1;r.rumors.push({from:p.name,to:target.name,text:'사건 직후 현장을 떠났다는 목격담이 있습니다.',round});add(r,p.name+'이(가) '+target.name+'에 대한 의혹을 흘렸습니다. 사실 여부는 확인되지 않았습니다.','rumor');}
    const sequence=['search','publish','defend','search','accuse'];const action=sequence[(round+p.characterIndex)%sequence.length];
    if(action==='search'){
      const location=r.case.places[(round+p.characterIndex)%r.case.places.length];
      const clue=r.case.clues.find(x=>x.place===location&&!r.discovered.includes(x.id))||r.case.clues.find(x=>!r.discovered.includes(x.id));
      if(clue){addEvidence(r,p,clue);add(r,p.name+'이(가) '+location+'을 수색했습니다. 발견한 내용은 공개하지 않았습니다.','action')}
      else add(r,p.name+'이(가) '+location+'을 다시 확인했습니다.','action');
    }else if(action==='publish'&&p.evidence.length){const ev=p.evidence.find(x=>!r.publicEvidence.some(y=>y.sourceId===x.sourceId))||p.evidence[0];r.publicEvidence.push({...ev,presenter:p.name});if(ev.suspect!==null&&ev.suspect!==undefined)r.players.find(x=>x.characterIndex===ev.suspect).suspicion+=1;add(r,p.name+'이(가) 증거를 공개했습니다: '+ev.title,'evidence')}
    else if(action==='defend'){p.suspicion=Math.max(0,p.suspicion-1);add(r,p.name+'이(가) 자신의 알리바이를 다시 진술했습니다.','action')}
    else if(action==='accuse'&&!p.accuseUsed){const target=r.players.find(x=>x.characterIndex===r.case.killer&&!x.isCulprit)||r.players.find(x=>x.id!==p.id);if(target){target.suspicion+=1;p.accuseUsed=true;add(r,p.name+'이(가) '+target.name+'을(를) 공개적으로 의심했습니다.','accuse')}}
    else add(r,p.name+'이(가) 사건 기록을 대조하고 있습니다.','action');
    p.acted=true;p.lastAction=action;p.lastActionRound=r.round;
  }
}
function enterVote(r){
  stopPhaseTimer(r);r.phase='vote';add(r,'최종 심문 시간이 끝났습니다. 각자는 진범이라고 생각하는 인물을 지목해야 합니다.','major');
  for(const p of r.players.filter(x=>x.bot)){const available=r.players.slice().sort((a,b)=>b.suspicion-a.suspicion);let target=available.find(x=>x.id!==p.id);if(p.isCulprit)target=available.find(x=>x.id!==p.id&&!x.isCulprit)||target;else target=available.find(x=>x.isCulprit)||target;if(target)r.votes[p.id]=target.characterIndex}
  startPhaseTimer(r,180);
  finishVote(r);
}
function finishVote(r){
  if(Object.keys(r.votes).length!==4)return;stopPhaseTimer(r);
  const counts=[0,0,0,0];Object.values(r.votes).forEach(i=>{if(Number.isInteger(i)&&i>=0&&i<4)counts[i]++});
  const max=Math.max(...counts),leaders=counts.map((n,i)=>n===max?i:-1).filter(i=>i>=0),winner=leaders.length===1?leaders[0]:-1,culprit=r.case.killer;
  r.phase='done';r.result={caught:winner===culprit,culpritIndex:culprit,culpritName:r.case.suspects[culprit].name,solution:r.case.suspects[culprit].secret,reason:r.case.suspects[culprit].goal,counts,winnerName:winner>=0?r.case.suspects[winner].name:'표가 분산됨'};
  add(r,winner===culprit?'정답입니다. 네 사람의 추리가 진범을 찾아냈습니다.':winner===-1?'투표가 갈렸습니다. 범인은 끝내 특정되지 않았습니다.':'오답입니다. 진범이 수사망을 빠져나갔습니다.','major');
}
function advanceRound(r){
  if(r.phase==='play'){
    if(!r.players.every(p=>p.acted))return;
    stopPhaseTimer(r);r.phase='talk';r.players.forEach(p=>p.intent='');add(r,'ROUND '+r.round+' — 행동이 접수됐습니다. 이제 4분 동안 단서를 공개하고 서로의 알리바이를 대조하세요.','major');
    startPhaseTimer(r,240,()=>advanceRound(r));botDiscussion(r);return;
  }
  if(r.phase!=='talk')return;stopPhaseTimer(r);if(r.round>=5){enterVote(r);return}
  r.round++;r.phase='play';r.players.forEach(p=>{p.acted=false;p.intent='';p.lastAction=''});
  add(r,'ROUND '+r.round+' — 사건 현장에 새로운 사실이 드러났습니다.','major');add(r.case.twists[r.round-2],'story');botTurn(r);startActionWindow(r);
}
function getRoom(r,pid){
  ensureRoomCollections(r);processPhaseDeadline(r);
  const me=getPlayer(r,pid);
  return {
    code:r.code,phase:r.phase,round:r.round,totalRounds:5,phaseEndsAt:r.phaseEndsAt||null,phaseDuration:r.phaseDuration||0,case:r.case?getCasePublic(r.case):null,
    players:r.players.map(p=>({id:p.id,name:p.name,bot:p.bot,characterIndex:p.characterIndex,characterName:p.characterName,roleTitle:p.roleTitle,acted:p.acted,intent:p.intent||'',lastAction:p.lastAction||'',missedTurns:p.missedTurns||0,suspicion:p.suspicion,rumorUsed:p.rumorUsed,isMe:p.id===pid})),
    me:me?{id:me.id,name:me.name,characterIndex:me.characterIndex,characterName:me.characterName,roleTitle:me.roleTitle,secret:me.secret,motive:me.motive,alibi:me.alibi,goal:me.goal,startingClue:me.startingClue,isCulprit:me.isCulprit,acted:me.acted,missedTurns:me.missedTurns||0,rumorUsed:me.rumorUsed,accuseUsed:me.accuseUsed,defenseUsed:me.defenseUsed,sabotageUsed:me.sabotageUsed,betrayUsed:me.betrayUsed,plantUsed:me.plantUsed,evidence:me.evidence}:null,
    publicEvidence:r.publicEvidence,rumors:r.rumors,requests:r.requests.slice(0,20).map(x=>requestPublic(r,x)),
    inbox:myRequests(r,pid),feed:r.feed,chat:r.chat,publicFacts:r.case?r.case.facts:[],votes:Object.keys(r.votes).length,hasVoted:r.votes[pid]!==undefined,result:r.result
  };
}
async function handle(req,res){
  const u=new URL(req.url,'http://localhost');
  if(req.method==='GET'&&u.pathname==='/api/health')return send(res,200,{ok:true,version:'2.0'});
  if(req.method==='GET'&&u.pathname==='/api/room'){
    const r=rooms.get(u.searchParams.get('code'));if(!r)return send(res,404,{error:'방을 찾을 수 없습니다.'});
    return send(res,200,getRoom(r,u.searchParams.get('pid')));
  }
  if(req.method!=='POST')return send(res,404,{error:'not found'});
  const b=await readBody(req);
  if(u.pathname==='/api/create'||u.pathname==='/api/solo'){
    const code=uid().slice(0,6),pid=crypto.randomUUID(),solo=u.pathname==='/api/solo';
    const r={code,phase:'lobby',round:0,players:[{id:pid,name:String(b.name||'플레이어').slice(0,16),bot:false}],feed:[],chat:[],requests:[],votes:{},result:null,solo};
    if(solo)for(let i=0;i<3;i++)r.players.push({id:crypto.randomUUID(),name:['AI 서아','AI 태오','AI 하림'][i],bot:true});
    rooms.set(code,r);if(solo)startGame(r);
    return send(res,200,{code,pid});
  }
  if(u.pathname==='/api/join'){
    const r=rooms.get(String(b.code||'').toUpperCase());if(!r)return send(res,404,{error:'방 코드를 다시 확인해 주세요.'});
    if(r.phase!=='lobby'||r.players.length>=4)return send(res,409,{error:'이미 시작했거나 인원이 가득 찬 방입니다.'});
    const pid=crypto.randomUUID();r.players.push({id:pid,name:String(b.name||'플레이어').slice(0,16),bot:false});add(r,String(b.name||'새 플레이어')+' 님이 입장했습니다.','action');
    if(r.players.length===4)startGame(r);
    return send(res,200,{code:r.code,pid});
  }
  const r=rooms.get(String(b.code||'').toUpperCase());if(!r)return send(res,404,{error:'방 정보가 사라졌습니다. 메인으로 돌아가 새 방을 만들어 주세요.'});
  ensureRoomCollections(r);processPhaseDeadline(r);
  const p=getPlayer(r,b.pid);if(!p)return send(res,403,{error:'참가자 정보를 확인할 수 없습니다. 메인으로 돌아가 새 방에 참가해 주세요.'});
  if(u.pathname==='/api/start'){
    if(r.phase!=='lobby')return send(res,409,{error:'이미 시작된 게임입니다.'});
    if(r.players.length!==4)return send(res,400,{error:'4명이 모여야 시작할 수 있습니다.'});
    startGame(r);return send(res,200,{ok:true});
  }
  if(u.pathname==='/api/intent'){
    if(r.phase!=='play'||p.acted)return send(res,409,{error:'현재 행동을 선택할 수 없습니다.'});
    const labels={search:'장소 수색',question:'인물 추궁',publish:'증거 공개',trade:'비밀 거래',rumor:'소문 흘리기',accuse:'공개 지목',defend:'알리바이 방어',sabotage:'증거 훼손',betray:'비밀 폭로',plant:'익명 조작 제보'};
    const type=String(b.type||'');p.intent=type==='clear'?'':(labels[type]||'행동 선택 중');
    if(p.intent)add(r,p.name+'이(가) '+p.intent+'을(를) 준비하고 있습니다.','thinking');
    return send(res,200,{ok:true});
  }
  if(u.pathname==='/api/action'){
    if(r.phase!=='play'||p.acted)return send(res,409,{error:'현재 라운드에서 이미 행동했거나 행동할 수 없습니다.'});
    const type=b.type;
    if(type==='search'){
      const location=r.case.places.includes(b.location)?b.location:r.case.places[0];
      let clue=r.case.clues.find(x=>x.place===location&&!r.discovered.includes(x.id));
      if(!clue)clue=r.case.clues.find(x=>!r.discovered.includes(x.id));
      if(clue){const ev=addEvidence(r,p,clue);add(r,p.name+'이(가) '+location+'을 수색했습니다. 개인 단서 '+ev.title+'을 확보했습니다.','action')}
      else add(r,p.name+'이(가) '+location+'을 수색했지만 새로운 단서는 찾지 못했습니다.','action');
    }else if(type==='question'){
      const target=getPlayer(r,b.target);if(!target||target.id===p.id)return send(res,400,{error:'질문할 다른 인물을 선택하세요.'});
      createRequest(r,p.id,target.id,'question',String(b.prompt||'사건 당시 어디에 있었습니까?').slice(0,200));
    }else if(type==='publish'){
      const ev=p.evidence.find(x=>x.id===b.evidenceId);if(!ev)return send(res,400,{error:'공개할 개인 증거를 선택하세요.'});
      if(!r.publicEvidence.some(x=>x.sourceId===ev.sourceId)){r.publicEvidence.push({...ev,presenter:p.name});if(ev.suspect!==null&&ev.suspect!==undefined){const suspect=r.players.find(x=>x.characterIndex===ev.suspect);if(suspect)suspect.suspicion+=2}add(r,p.name+'이(가) 증거를 공개했습니다: '+ev.title+' — '+ev.text,'evidence')}
      else add(r,p.name+'이(가) 이미 공개된 증거를 다시 제시했습니다.','action');
    }else if(type==='trade'){
      const target=getPlayer(r,b.target),ev=p.evidence.find(x=>x.id===b.evidenceId);if(!target||target.id===p.id||!ev)return send(res,400,{error:'거래 상대와 공유할 단서를 선택하세요.'});
      createRequest(r,p.id,target.id,'trade',String(b.message||'이 단서를 공유할 테니 서로의 정보를 교환합시다.').slice(0,200),ev);
    }else if(type==='rumor'){
      const target=getPlayer(r,b.target);if(!target||target.id===p.id||p.rumorUsed)return send(res,400,{error:'소문을 퍼뜨릴 대상이 올바르지 않거나 이미 사용했습니다.'});
      p.rumorUsed=true;target.suspicion+=1;const text=String(b.rumor||'사건 직후 현장을 떠났다는 목격담이 있습니다.').slice(0,200);r.rumors.push({from:p.name,to:target.name,text,round:r.round});add(r,p.name+'이(가) '+target.name+'에 관한 의혹을 흘렸습니다: '+text+' (사실 여부 미확인)','rumor');
    }else if(type==='accuse'){
      const target=getPlayer(r,b.target);if(!target||target.id===p.id||p.accuseUsed)return send(res,400,{error:'지목 대상이 올바르지 않거나 이미 사용했습니다.'});
      p.accuseUsed=true;target.suspicion+=2;add(r,p.name+'이(가) '+target.name+'을(를) 공개 지목했습니다.','accuse');
    }else if(type==='defend'){
      if(p.defenseUsed)return send(res,400,{error:'알리바이 재진술은 한 번만 사용할 수 있습니다.'});
      p.defenseUsed=true;p.suspicion=Math.max(0,p.suspicion-2);add(r,p.name+'이(가) 알리바이를 공개적으로 재진술했습니다. 자신의 의심도가 낮아졌습니다.','action');
    }else if(type==='betray'){
      const target=getPlayer(r,b.target);if(!target||target.id===p.id||p.betrayUsed)return send(res,400,{error:'폭로 대상이 올바르지 않거나 이미 사용했습니다.'});
      p.betrayUsed=true;const leaked={id:uid(),sourceId:'leak-'+uid(),title:target.characterName+'의 개인 기록 유출',text:target.startingClue,place:'개인 기록 유출',suspect:target.characterIndex,presenter:p.name,leaked:true};
      r.publicEvidence.push(leaked);target.suspicion+=1;add(r,p.name+'이(가) '+target.name+'의 개인 기록을 공개했습니다. 신뢰 관계가 흔들립니다.','betray');
    }else if(type==='plant'){
      const target=getPlayer(r,b.target);if(!p.isCulprit||p.plantUsed||!target||target.id===p.id)return send(res,403,{error:'익명 제보는 범인만 한 번 사용할 수 있습니다.'});
      p.plantUsed=true;const location=r.case.places[(r.round+p.characterIndex)%r.case.places.length];
      const fake={id:uid(),sourceId:'fake-'+uid(),title:'익명 목격 제보',text:'사건 직전 '+target.characterName+'이(가) '+location+' 부근에서 목격됐다는 제보가 도착했다. 제보자의 신원은 확인되지 않았다.',place:'익명 제보',suspect:target.characterIndex,presenter:'익명 제보',forged:true};
      r.publicEvidence.push(fake);target.suspicion+=2;add(r,'익명의 제보가 도착했습니다. '+target.characterName+'의 동선에 의혹이 제기됩니다.','rumor');
    }else if(type==='sabotage'){
      if(!p.isCulprit||p.sabotageUsed)return send(res,403,{error:'이 행동은 범인만 한 번 사용할 수 있습니다.'});
      const ev=r.publicEvidence.find(x=>x.id===b.evidenceId);if(!ev)return send(res,400,{error:'훼손할 공개 증거를 선택하세요.'});
      ev.damaged=true;p.sabotageUsed=true;add(r,'누군가 공개 증거 "'+ev.title+'"를 훼손했습니다. 증거의 일부를 더는 확인할 수 없습니다.','major');
    }else return send(res,400,{error:'알 수 없는 행동입니다.'});
    p.acted=true;p.lastAction=type;p.lastActionRound=r.round;p.intent='';advanceRound(r);return send(res,200,{ok:true});
  }
  if(u.pathname==='/api/share'){
    if(r.phase!=='talk')return send(res,409,{error:'증거 공개는 자유 토론 시간에만 가능합니다.'});
    const ev=p.evidence.find(x=>x.id===b.evidenceId);if(!ev)return send(res,400,{error:'공개할 개인 증거를 찾을 수 없습니다.'});
    if(r.publicEvidence.some(x=>x.sourceId===ev.sourceId))return send(res,409,{error:'이미 공개된 증거입니다.'});
    r.publicEvidence.push({...ev,presenter:p.name});
    if(ev.suspect!==null&&ev.suspect!==undefined){const suspect=r.players.find(x=>x.characterIndex===ev.suspect);if(suspect)suspect.suspicion+=1}
    add(r,p.name+'이(가) 토론 중 개인 단서를 공개했습니다: '+ev.title,'evidence');
    return send(res,200,{ok:true});
  }
  if(u.pathname==='/api/respond'){
    const reqObj=r.requests.find(x=>x.id===b.requestId&&x.status==='pending'&&x.to===p.id);if(!reqObj)return send(res,404,{error:'응답할 요청이 없습니다.'});
    if(reqObj.type==='question'){
      reqObj.status='answered';reqObj.choice=String(b.choice||'truth');reqObj.answer=String(b.message||'지금은 답변할 수 없습니다.').slice(0,300);
      const label=reqObj.choice==='truth'?'답변':reqObj.choice==='deny'?'반박':'답변 거부';
      add(r,p.name+'이(가) '+getPlayer(r,reqObj.from).name+'의 질문에 '+label+'했습니다: '+reqObj.answer,'reply');
    }else if(reqObj.type==='trade'){
      const accept=b.choice==='accept';reqObj.status=accept?'accepted':'declined';
      if(accept){const from=getPlayer(r,reqObj.from),ev=from.evidence.find(x=>x.id===reqObj.evidenceId);if(ev)p.evidence.push({...ev,id:uid(),owner:p.name});add(r,p.name+'이(가) '+from.name+'의 단서 공유 제안을 수락했습니다.','deal')}
      else add(r,p.name+'이(가) '+getPlayer(r,reqObj.from).name+'의 비밀 거래를 거절했습니다.','reply');
    }
    return send(res,200,{ok:true});
  }
  if(u.pathname==='/api/chat'){
    const msg=String(b.msg||'').trim().slice(0,300);
    if(msg){r.chat.push({id:uid(),name:p.name,msg,time:new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})});add(r,p.name+': '+msg,'chat');botReply(r,msg)}
    return send(res,200,{ok:true});
  }
  if(u.pathname==='/api/vote'){
    if(r.phase!=='vote')return send(res,409,{error:'아직 최종 투표 단계가 아닙니다.'});
    if(r.votes[p.id]!==undefined)return send(res,409,{error:'이미 최종 지목을 제출했습니다.'});
    const target=Number(b.target);if(!Number.isInteger(target)||target<0||target>3)return send(res,400,{error:'지목할 용의자를 선택하세요.'});
    r.votes[p.id]=target;finishVote(r);return send(res,200,{ok:true});
  }
  return send(res,404,{error:'not found'});
}
const server=http.createServer((req,res)=>{
  if(req.method==='OPTIONS'){res.writeHead(204,{'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'content-type'});return res.end()}
  const url=new URL(req.url,'http://localhost'),pathname=url.pathname;
  if(pathname.startsWith('/api/'))return handle(req,res).catch(e=>send(res,500,{error:e.message}));
  let relative;try{relative=decodeURIComponent(pathname).split('/').filter(Boolean).join('/')||'index.html'}catch(e){res.writeHead(400);return res.end('Bad request')}
  const root=path.resolve(__dirname,'public'),file=path.resolve(root,relative);
  if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);return res.end('Forbidden')}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found')}const ext=path.extname(file);res.writeHead(200,{'content-type':ext==='.css'?'text/css':ext==='.js'?'text/javascript':'text/html; charset=utf-8'});res.end(data)});
});
server.listen(PORT,'0.0.0.0',()=>console.log('Case Files 2.0 listening on '+PORT));
