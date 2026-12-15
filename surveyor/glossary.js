(function () {
  window.GLOSSARY_CARDS = [
  {
    "id": "term_kijunten",
    "term": "基準点",
    "aliases": [],
    "count": 149,
    "text": "すべての測量の基礎となる位置（緯度・経度・標高）の基準を与える点。電子基準点・三角点・水準点・多角点などがあり、測量法に基づく永久標識が設置される。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_24",
    "term": "公共測量",
    "aliases": [],
    "count": 122,
    "text": "公共測量とは、国や地方公共団体がその業務の用に供するために行う測量をいう。土地調査や地形図作成などが該当し、公共測量の基準に従って実施される。民間が自らの目的で行う民間測量と対をなす概念である。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_25",
    "term": "作業規程の準則",
    "aliases": [],
    "count": 116,
    "text": "測量法に基づき国土交通省が定める、各種の測量作業を実施する際の一般的な基準や手順を示したものである。これにより測量の精度と標準化を確保し、正確な成果物の作成を目的としている。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_gnss",
    "term": "GNSS",
    "aliases": [
      "全地球航法衛星システム"
    ],
    "count": 27,
    "text": "GNSSとは、人工衛星の電波を受信して測地座標や時刻を決定するシステム全体の総称である。アメリカのGPSや日本の準天頂衛星（QZSS）などがこれに該当する。測量では、複数のGNSSを同時に観測することで精度や信頼性を高めることができる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_112",
    "term": "国土地理院",
    "aliases": [],
    "count": 26,
    "text": "国土地理院は、国土交通省の外局であり、国土地理の調査研究や地図・地理情報の作成と提供を行う機関である。測量士補試験では、基準点の設置や地形図の作成主体として重要な役割を担う。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_33",
    "term": "基準点測量",
    "aliases": [],
    "count": 25,
    "text": "基準点測量とは、公共測量において水準点や三角点などの基準点の位置・高さなどを観測して決定するための測量である。公共測量を実施する際に、既知の基準点から観測を行うために用いられる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_qzss",
    "term": "準天頂衛星",
    "aliases": [
      "準天頂衛星システム",
      "准天頂衛星",
      "QZSS",
      "みちびき"
    ],
    "count": 22,
    "text": "日本のほぼ真上（天頂）付近に長時間滞在する8の字軌道をとる測位衛星システム（愛称：みちびき／QZSS）。ビルの谷間や山間部でもGPS等を補完し、センチメートル級測位補強サービス（CLAS）を提供する。",
    "image": "./svg/term_qzss.svg",
    "needsDiagram": true,
    "diagramPrompt": ""
  },
  {
    "id": "term_28",
    "term": "水準測量",
    "aliases": [],
    "count": 21,
    "text": "水準儀を用いて水平な視線を基準として2点間の高低差（標高差）を測定する測量である。得られた高低差を基準点の標高に加減することで、未知地点の標高を求める。",
    "image": "./svg/term_28.svg",
    "needsDiagram": true,
    "diagramPrompt": "Direct leveling schematic: leveling instrument in center between two leveling staffs, horizontal line of sight, backsight BS and foresight FS readings showing elevation difference"
  },
  {
    "id": "term_2",
    "term": "トータルステーション",
    "aliases": [],
    "count": 18,
    "text": "トータルステーションは、電子測角器と電磁波距離計を一体化した測量機器である。角度と距離の観測値から座標を自動計算・記録できるため、精密な位置決めや地形測量に広く用いられる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_4",
    "term": "ジオイド",
    "aliases": [
      "ジオイド高"
    ],
    "count": 15,
    "text": "ジオイドとは、平均海面を大陸下にも延長した重力ポテンシャルが一定の仮想的な面のことである。ジオイド高とは、このジオイド面を基準面として測った高さであり、一般に標高や海抜と呼ばれるものである。",
    "image": "./svg/term_4.svg",
    "needsDiagram": true,
    "diagramPrompt": "Cross-section diagram showing three curved surfaces from bottom to top: Reference Ellipsoid, Geoid, and Earth Terrain surface, with vertical arrows for Ellipsoidal Height H_e, Geoid Height N, and Orthometric Height H"
  },
  {
    "id": "term_8",
    "term": "標準偏差",
    "aliases": [],
    "count": 14,
    "text": "標準偏差は、観測値のばらつきや誤差の大きさを表す尺度である。真値が不明な場合、観測値の分散の平方根として求められる。測量では、観測精度の評価や誤差解析に用いられる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_96",
    "term": "水準点",
    "aliases": [],
    "count": 13,
    "text": "水準測量において、既知の標高（基準高）を有する点のこと。未知地点の標高を求める際の基準として用いられる。国土地理院が設置・管理する一級水準点や二級水準点がこれに該当する。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_26",
    "term": "測量計画機関",
    "aliases": [],
    "count": 12,
    "text": "測量計画機関とは、国及び地方公共団体が測量を計画する機関をいう。具体的には、各省庁や裁判所、地方自治体などが該当する。測量計画機関は、測量の計画を定め、測量実施機関にその実施を命じたり委託したりする。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_uav",
    "term": "UAV",
    "aliases": [],
    "count": 11,
    "text": "無人航空機（UAV）とは、乗員を載せずに遠隔操作や自律飛行によって空を飛ぶ航空機のことである。測量では、航空写真の撮影や地形観測に広く利用され、有人機よりも安価で柔軟な測量作業を実現する。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_rtk",
    "term": "RTK",
    "aliases": [
      "RTK法"
    ],
    "count": 11,
    "text": "RTKとは、リアルタイムキネマティックの略で、GPS衛星測位における高精度な位置決め手法である。\n基準点と移動点の観測データをリアルタイムで処理し、センチメートル級の精度で座標を求める。\n単独では誤差が大きいため、基準点の既知座標や地上測量と組み合わせることで精度を確保する。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_23",
    "term": "基本測量",
    "aliases": [],
    "count": 10,
    "text": "基本測量とは、国または地方公共団体が実施する測量をいう。これには、地図の作成や座標系の設定など、基本地理情報の整備を目的とする測量が含まれる。一般測量と対比される概念である。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_gps",
    "term": "GPS",
    "aliases": [],
    "count": 10,
    "text": "GPSは全地球測位システムのことで、複数の人工衛星から発射される電波の到達時間を測定し、地上の観測点の座標を決定するシステムである。測量では、基準点や地形の位置特定に広く利用されている。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_27",
    "term": "測量作業機関",
    "aliases": [],
    "count": 9,
    "text": "測量作業機関とは、測量士補登録証の交付を受けた者が測量を業とする場合に、その業務を行う事務所のことである。所在地を変更した場合は、変更前の所在地を管轄する都道府県知事へ届出を行う必要がある。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_3",
    "term": "電子基準点",
    "aliases": [],
    "count": 9,
    "text": "電子基準点は、国土地理院が設置・運用するGNSS観測所であり、その観測データをインターネット等で提供する基準点である。利用者はこのデータを用いて、リアルタイムまたは事後処理で位置を決定できる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_gis",
    "term": "GIS",
    "aliases": [
      "地理情報システム"
    ],
    "count": 9,
    "text": "GIS（地理情報システム）は、地理的な空間データを収集・保存し、処理や分析、表示を行うための情報システムである。測量では、地形図の作成や土地利用の解析など、空間情報の管理と活用を行う際に広く用いられる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_41",
    "term": "スタティック法",
    "aliases": [],
    "count": 8,
    "text": "水準測量の観測方法の一つである。後視と前視を同時に観測せず、片方の標尺を観測して記録してからもう片方を観測する。温度変化などによる影響を小さくするために行われる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_22",
    "term": "基盤地図情報",
    "aliases": [],
    "count": 8,
    "text": "国土地理院が作成・提供する、地形図やデジタル地図の基盤となる地理情報である。等高線、建物、道路などの地物や地形を電子データとして表現している。各種地図作成や空間情報処理の基礎資料として広く利用されている。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_chishin",
    "term": "地心直交座標",
    "aliases": [
      "地心直交座標系"
    ],
    "count": 8,
    "text": "地球の重心を原点とし、地球の自転軸（北極方向）をZ軸、グリニッジ子午線と赤道の交点をX軸、東経90度方向をY軸とする3次元直交座標系。GNSS測位や世界測地系の基礎となる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_5",
    "term": "楕円体高",
    "aliases": [],
    "count": 8,
    "text": "楕円体高とは、測点から参考楕円体までの距離のことである。GNSS観測ではこの高さが直接得られるが、実際の標高（ジオイド基準）を得るには、ジオイドのふくらみを減算する必要がある。",
    "image": "./svg/term_5.svg",
    "needsDiagram": true,
    "diagramPrompt": "Vertical cross-section diagram of Ellipsoidal Height vs Geoid Height vs Orthometric Height above reference ellipsoid and geoid"
  },
  {
    "id": "term_110",
    "term": "測量士",
    "aliases": [],
    "count": 8,
    "text": "測量士は、測量法に基づく国家資格であり、地形測量や地籍測量などの測量業務を独占的に行うことができる。測量士補が補助的な業務を行うのに対し、測量計画の策定や成果物の作成・報告など、より高度な業務を担当する。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_42",
    "term": "キネマティック法",
    "aliases": [],
    "count": 7,
    "text": "GPS測量の観測方式の一つで、基準点と移動点を同時に連続的に観測して相対座標を求める方法である。静的法や準動的法よりも観測時間が短く、リアルタイムで高精度な位置決めを行うRTKの基礎となる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_73",
    "term": "地上画素寸法",
    "aliases": [
      "GSD"
    ],
    "count": 7,
    "text": "地上画素寸法（GSD）とは、航空写真や衛星画像において、画像上の1画素が地上で表す実距離のことである。飛行高度やレンズの焦点距離、センサーの画素サイズによって決まり、写真の解像度を示す指標として用いられる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_35",
    "term": "世界測地系",
    "aliases": [],
    "count": 7,
    "text": "地球全体の形状や重力場を基準として用いる座標系の総称である。国ごとに異なる局所測地系とは異なり、地球全体を一つの基準として扱う。GPSなどで広く利用されているWGS84が代表的な例である。",
    "image": "./svg/term_35.svg",
    "needsDiagram": true,
    "diagramPrompt": "3D Earth sphere with geocentric XYZ coordinate axes: origin at Earth center, Z-axis pointing to North Pole, X-axis pointing to intersection of Greenwich Prime Meridian and Equator, Y-axis pointing 90 degrees East"
  },
  {
    "id": "term_74",
    "term": "点群データ",
    "aliases": [],
    "count": 7,
    "text": "レーザースキャナーで得られる空間上の座標と強度などの情報を持つ多数の点の集合データである。地形や構造物の三次元形状を表現し、等高線や断面図などの作成に用いられる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_78",
    "term": "数値地形図",
    "aliases": [],
    "count": 7,
    "text": "数値地形図とは、紙の地形図の内容を標高や座標などの数値データとして表現したものである。これにより地形の解析や編集が容易になり、電子地図や地理情報システムの基礎データとして利用される。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_rtk_39",
    "term": "ネットワーク型RTK",
    "aliases": [],
    "count": 6,
    "text": "複数の基準点の観測データを処理して補正情報を生成し、移動機に配信するRTK測量方式である。基準点の設置が不要で、広域にわたりリアルタイムで高精度な座標を決定できる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_76",
    "term": "航空レーザ測量",
    "aliases": [],
    "count": 6,
    "text": "航空機などに搭載したレーザ測距儀を用いて、地表や地物までの距離を測定し地形の三次元データを作成する測量方法である。直接距離を測るため、植生下や建物の形状を高精度に取得できる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_9",
    "term": "誤差伝播",
    "aliases": [
      "誤差伝搬"
    ],
    "count": 6,
    "text": "観測量に含まれる誤差が、計算式を通じて最終的な計算結果に波及する現象を指す。測量では、観測値の誤差が座標や面積などの導出量にどのように影響するかを評価するために用いられる概念である。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_dsm",
    "term": "DSM",
    "aliases": [
      "数値表層モデル"
    ],
    "count": 6,
    "text": "DSMは、建物や樹木などの地表にある物体の最上部の高さを表現するモデルである。地形の起伏のみを表現するDEM（数値標高モデル）とは異なり、航空写真やLiDARデータから作成される。",
    "image": "./svg/term_dsm.svg",
    "needsDiagram": true,
    "diagramPrompt": "Cross-section comparison of DSM (Digital Surface Model tracing tops of buildings and trees) vs DEM (Digital Elevation Model tracing bare ground)"
  },
  {
    "id": "term_105",
    "term": "標定点",
    "aliases": [],
    "count": 6,
    "text": "標定点とは、その位置（座標や高さ）がすでに決定されており、測量の基準として用いられる点のことである。水準測量や位置測量において、既知の点から未知の点を求める際の基準となる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_75",
    "term": "地上レーザスキャナ",
    "aliases": [],
    "count": 5,
    "text": "地面上に設置し、レーザ光を照射することで周囲の地形や構造物の距離・角度を高速に計測する機器である。これにより高密度な三次元点群データを取得し、地形測量や構造物の計測・監視に用いられる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_34",
    "term": "平面直角座標系",
    "aliases": [],
    "count": 5,
    "text": "互いに直交する2本の軸を用いて平面上の位置を表す座標系のことである。測量では、経緯度から算出される日本測地系や世界測地系の座標（X, Y）として用いられ、国土地理院の基準点座標もこれに基づいている。",
    "image": "./svg/term_34.svg",
    "needsDiagram": true,
    "diagramPrompt": "Plane rectangular coordinate system in Japan: +X axis pointing North, +Y axis pointing East, clockwise azimuth angle from +X axis"
  },
  {
    "id": "term_71",
    "term": "オルソ画像",
    "aliases": [
      "正射投影画像"
    ],
    "count": 5,
    "text": "航空写真や衛星画像を、地形の高低差による歪みやカメラの傾きなどを補正し、地図と同じように一定の縮尺で平面に投影した画像のこと。正確な距離や面積の測定、および他の地図データとの重ね合わせに利用される。",
    "image": "./svg/term_71.svg",
    "needsDiagram": true,
    "diagramPrompt": "Comparison diagram: central perspective aerial photo showing building radial lean vs orthographic orthoimage with buildings upright"
  },
  {
    "id": "term_itrf",
    "term": "ITRF",
    "aliases": [],
    "count": 5,
    "text": "ITRFは国際地球座標系の略称であり、GNSSなどの宇宙測地技術を用いて実現される地球全体の基準座標系である。日本では、JGD2011の原点や軸がITRFの実現系（例：ITRF2014）に一致するよう定義されている。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_86",
    "term": "用地測量",
    "aliases": [],
    "count": 5,
    "text": "公共事業等のために土地を収用する場合、対象地の地番・地目・面積や境界線などを調査し、収用計画や補償の基礎資料とするための測量である。土地収用法上の「用地調査」に相当する概念として用いられる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_dem",
    "term": "DEM",
    "aliases": [
      "数値標高モデル"
    ],
    "count": 5,
    "text": "数値標高モデル（DEM）とは、地表の標高情報を規則的な格子状のデータとして表現したものである。地形を数値化し、コンピュータ上で処理・解析するための基礎データとして広く用いられている。",
    "image": "./svg/term_dem.svg",
    "needsDiagram": true,
    "diagramPrompt": "Cross-section comparison of bare-earth DEM grid surface versus buildings and vegetation above ground"
  },
  {
    "id": "term_89",
    "term": "方向角",
    "aliases": [],
    "count": 5,
    "text": "基準点から目標点への方向を、北方向を0度とし時計回りに測った角度のこと。0度から360度の範囲で表され、測量において目標点の方位を特定するために用いられる。",
    "image": "./svg/term_89.svg",
    "needsDiagram": true,
    "diagramPrompt": "2D coordinate plane showing grid north (+X axis) and clockwise direction angle alpha to a survey line from point A to point B"
  },
  {
    "id": "term_97",
    "term": "三角点",
    "aliases": [],
    "count": 5,
    "text": "三角点とは、国土地理院が設置した基準点の一種であり、精密な座標と標高を有する。測量において位置や高さの基準として広く用いられる。地上にはコンクリート製の柱や金属製の標識が設置されている。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_65",
    "term": "交角",
    "aliases": [],
    "count": 5,
    "text": "2つの直線が交差するときに生じる角のことで、一般に0度から180度の範囲で表される。測量では2つの観測方向のなす角を指し、水平交角や鉛直交角がある。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_104",
    "term": "主点",
    "aliases": [],
    "count": 5,
    "text": "地図投影において、標準経線と基準緯度の交点で、変形が最小となる基準点をいう。地形図上では経緯度の交点として示され、位置の特定や縮尺の基準となる。",
    "image": "./svg/term_104.svg",
    "needsDiagram": true,
    "diagramPrompt": "Camera projection geometry: optical axis from perspective center perpendicular to image plane meeting at principal point"
  },
  {
    "id": "term_95",
    "term": "日本経緯度原点",
    "aliases": [],
    "count": 4,
    "text": "日本経緯度原点は、かつて日本の地図作成に用いられていた経緯度基準である。原点は東京都の青山測候所に置かれ、ベッセル楕円体を採用している。現在は日本測地系2000（JGD2000）に置き換えられた。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_11",
    "term": "クロソイド",
    "aliases": [
      "クロソイド曲線"
    ],
    "count": 4,
    "text": "曲率（半径の逆数）が弧長に比例して変化する曲線である。道路や鉄道の平面線形において、直線と円弧を滑らかに接続するために用いられる。",
    "image": "./svg/term_11.svg",
    "needsDiagram": true,
    "diagramPrompt": "Clothoid transition curve diagram: straight road smoothly transitioning through clothoid spiral with gradually decreasing radius into circular arc"
  },
  {
    "id": "term_103",
    "term": "撮影基線",
    "aliases": [],
    "count": 4,
    "text": "航空写真測量において、隣接する2枚の航空写真を撮影した際のカメラの光学中心を結ぶ線分のことである。立体視や地上点の位置決定を行う際の基準となり、その長さを撮影基線長と呼ぶ。",
    "image": "./svg/term_103.svg",
    "needsDiagram": true,
    "diagramPrompt": "Aerial photogrammetry geometry: two consecutive camera stations separated by air base B at flying height H above ground, showing stereo overlap"
  },
  {
    "id": "term_111",
    "term": "測量士補",
    "aliases": [],
    "count": 4,
    "text": "測量法に基づく国家資格であり、測量士を補助して測量業務に従事する。測量士補の資格を取得すると、測量士を補佐して測量の補助業務を行うことができる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_50",
    "term": "偏心点",
    "aliases": [],
    "count": 4,
    "text": "基準点の観測が困難な場合などに、基準点から一定の距離と方位で設定される補助的な観測点のことである。基準点から偏心した位置にあるためこの名称がつけられた。観測した距離と方位を基準点の座標に適用し、対象地点を求める。",
    "image": "./svg/term_50.svg",
    "needsDiagram": true,
    "diagramPrompt": "Eccentric station survey geometry: main station, eccentric point, eccentric distance e, eccentric angle, and target point forming triangle"
  },
  {
    "id": "term_87",
    "term": "閉合差",
    "aliases": [],
    "count": 4,
    "text": "観測誤差により、理論上は一定の値になるべきであるはずの測量結果に生じるずれのこと。例えば、水準測量では始点と終点が同じであるはずの高差の合計が0にならないこと、三角点測量では各測点における水平角の和が360度にならないことを指す。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_113",
    "term": "測量標",
    "aliases": [],
    "count": 4,
    "text": "測量標とは、基準点や境界点などの位置を地上に示すための標識である。地面に埋設するものや建物に取り付けるものがあり、測量の継続性や正確性を確保するために設置される。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_sokuchiseika",
    "term": "測地成果2024",
    "aliases": [
      "測地成果"
    ],
    "count": 3,
    "text": "国土地理院が定める測量の基準となる座標・標高の成果体系。地殻変動の補正や衛星測位・ジオイド2024に基づく新たな標高体系への移行に伴い、令和7年（2025年）4月に標高成果が改定された。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_94",
    "term": "日本水準原点",
    "aliases": [],
    "count": 3,
    "text": "日本水準原点は、日本の標高の基準となる点で、東京都千代田区の国土地理院庁舎内に設置されている。その標高は東京、横浜、長崎の平均海面を基準に24.451メートルと定められている。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_61",
    "term": "正規分布",
    "aliases": [],
    "count": 3,
    "text": "観測値の誤差が中心値を中心に左右対称に分布し、小さい誤差ほど頻度が高く、大きい誤差ほど低くなる統計的分布。測量では、偶然誤差の分布として正規分布が仮定されることが多い。",
    "image": "./svg/term_61.svg",
    "needsDiagram": true,
    "diagramPrompt": "Normal distribution bell curve diagram with mean mu at center and shaded bands for +/-1 sigma (68.3%), +/-2 sigma (95.5%), +/-3 sigma (99.7%)"
  },
  {
    "id": "term_84",
    "term": "深浅測量",
    "aliases": [],
    "count": 3,
    "text": "深浅測量とは、河川や湖沼などの水域の水深を測定する測量のことである。水底の地形や流路の状態を把握し、河川管理や治水計画に活用するために実施される。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_108",
    "term": "品質評価",
    "aliases": [],
    "count": 3,
    "text": "測量の成果物や作業過程について、要求された品質（精度・信頼性など）を満たしているかを評価・判定する行為である。ISO 9001などの品質管理システムにおいて、測定した結果や成果物を基準と照らして客観的に検証するプロセスを指す。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_53",
    "term": "鉛直軸",
    "aliases": [],
    "count": 3,
    "text": "トータルステーションやテオドールなどの測量用機器において、水平円盤が回転する軸のこと。整平を正しく行えば完全に鉛直になるべきである。これが傾いていると水平角の測定に誤差が生じるため、機器の調整が必要となる。",
    "image": "./svg/term_53.svg",
    "needsDiagram": true,
    "diagramPrompt": "Total station three perpendicular axes diagram: vertical axis V, horizontal trunnion axis H, and telescope line of sight collimation axis"
  },
  {
    "id": "term_106",
    "term": "検証点",
    "aliases": [],
    "count": 3,
    "text": "検証点とは、既知の座標や標高を持つ点に対して観測を行い、測量成果の精度と整合性を確認するために用いる点をいう。観測値と既知値の差が許容誤差の範囲内にあることで、作業の正確性を保証する役割を果たす。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_99",
    "term": "厳密水平網平均計算",
    "aliases": [],
    "count": 2,
    "text": "水準測量の観測値に対して、誤差を最小二乗法により分配して各測点の標高を求める調整計算。観測値の精度（重み）を考慮し、最も確実な標高である最可値を算出する。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_100",
    "term": "厳密高低網平均計算",
    "aliases": [],
    "count": 2,
    "text": "厳密高低網平均計算とは、複数の高低路からなる測量網において、発生した閉合差を最小二乗法を用いて同時に調整する計算方法である。これにより、各観測点の最も確からしい高低を決定する。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_29",
    "term": "直接水準測量",
    "aliases": [],
    "count": 2,
    "text": "水準器と標尺を用いて、2点間の高低差を直接測定する測量方法である。角度や距離から間接的に高低差を求める間接水準測量と対になる用語で、地形の標高決定に広く用いられる。",
    "image": "./svg/term_29.svg",
    "needsDiagram": true,
    "diagramPrompt": "Direct leveling schematic: level instrument with horizontal sightline between backsight rod and foresight rod"
  },
  {
    "id": "term_30",
    "term": "間接水準測量",
    "aliases": [],
    "count": 2,
    "text": "既知の標高点から出発し、各測点間の高差を測定して未知点の標高を求める測量方法である。終点が既知の標高点であれば閉路となり、未知点であれば経路となる。",
    "image": "./svg/term_30.svg",
    "needsDiagram": true,
    "diagramPrompt": "Indirect trigonometric leveling schematic: total station measuring slope distance S and vertical angle alpha to target prism, showing height difference delta H = S * sin(alpha)"
  },
  {
    "id": "term_67",
    "term": "空中写真測量",
    "aliases": [],
    "count": 2,
    "text": "航空機などから地上を撮影した空中写真を用いて、地形や地物の位置・形状を求める測量のことである。写真を解析することで等高線や建物を三次元的に把握し、地形図の作成などに用いられる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_101",
    "term": "オーバラップ",
    "aliases": [
      "オーバーラップ"
    ],
    "count": 2,
    "text": "航空写真において、隣接する2枚の写真が重複している部分のことである。このオーバーラップがあることで立体視が可能となり、地物や地形の三次元的な位置を決定する写真測量作業が行える。",
    "image": "./svg/term_101.svg",
    "needsDiagram": true,
    "diagramPrompt": "Aerial photography overlap diagram: 60 percent forward overlap along flight line and 30 percent sidelap between adjacent flight strips"
  },
  {
    "id": "term_6",
    "term": "準拠楕円体",
    "aliases": [],
    "count": 2,
    "text": "地球の不規則な形状を近似するために用いる回転楕円体のこと。大地座標系における経度・緯度・高さの基準面として機能する。日本では旧日本測地系や世界測地系などで用いられる。",
    "image": "./svg/term_6.svg",
    "needsDiagram": true,
    "diagramPrompt": "Earth cross-section comparing flattened reference ellipsoid with semi-major axis a and semi-minor axis b against irregular geoid surface"
  },
  {
    "id": "term_107",
    "term": "メタデータ",
    "aliases": [],
    "count": 2,
    "text": "メタデータとは、地理空間情報や測量成果物などのデータ自体ではなく、そのデータの属性を記述するデータのことである。作成者や座標系、精度などが含まれ、データの検索や管理を容易にする。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_sar",
    "term": "干渉SAR",
    "aliases": [
      "SAR",
      "合成開口レーダ"
    ],
    "count": 2,
    "text": "人工衛星等に搭載した合成開口レーダ（SAR）で同一地域を異なる時期に観測し、マイクロ波の位相差から地震・火山活動・地盤沈下などによる数cm規模の地表面変動を面的に検出する技術。",
    "image": "./svg/term_sar.svg",
    "needsDiagram": true,
    "diagramPrompt": ""
  },
  {
    "id": "term_55",
    "term": "地球曲率",
    "aliases": [
      "球差"
    ],
    "count": 2,
    "text": "地球曲率、別名球差とは、地球が丸いことにより生じる誤差のことである。水準測量などで水平な視線を引いたとき、実際の水準面との間に生じる高低差を指す。測定距離が長くなるほど影響が大きくなるため、補正が必要となる。",
    "image": "./svg/term_55.svg",
    "needsDiagram": true,
    "diagramPrompt": "Earth curvature and atmospheric refraction diagram: curved Earth surface dropping below horizontal tangent line, showing curvature correction and refraction bending"
  },
  {
    "id": "term_57",
    "term": "偶然誤差",
    "aliases": [],
    "count": 2,
    "text": "観測値に生じる誤差のうち、その原因を特定できないものをいう。正負の符号で等しく現れ、観測回数を増やすと相互に打ち消し合うため、平均値が真の値に近づく性質を持つ。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_85",
    "term": "音響測深",
    "aliases": [],
    "count": 2,
    "text": "音響測深とは、水中に超音波を送信し、海底で反射して戻ってくるまでの時間を計測することで水深を求める方法である。水深は、水中の音速と往復時間の積を2で割ることで算出される。水測や地形測量において広く用いられる基本的な測定手法である。",
    "image": "./svg/term_85.svg",
    "needsDiagram": true,
    "diagramPrompt": "Hydrographic echo sounding schematic: survey vessel emitting acoustic beam cone to seabed, measuring water depth from travel time"
  },
  {
    "id": "term_10",
    "term": "最確値",
    "aliases": [],
    "count": 2,
    "text": "観測誤差を含む複数の観測値から、最小二乗法などの統計的手法を用いて推定される最も信頼性の高い値のこと。真の値に最も近いと判断されるため、測量における調整計算の結果として用いられる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_13",
    "term": "単曲線",
    "aliases": [],
    "count": 2,
    "text": "単曲線とは、一定の半径をもつ円弧のみからなる曲線をいう。道路や鉄道の路線設計において、直線と直線を円弧でつなぐ際に用いられる基本的な曲線形状である。複合曲線や緩和曲線を伴うものと対比される概念である。",
    "image": "./svg/term_13.svg",
    "needsDiagram": true,
    "diagramPrompt": "Simple circular curve geometry diagram: intersection point IP, intersection angle I, tangent length TL, external distance SL, middle ordinate M, radius R, BC and EC points"
  },
  {
    "id": "term_alb",
    "term": "ALB",
    "aliases": [
      "航空レーザ測深"
    ],
    "count": 2,
    "text": "ALB（航空レーザ測深）は、航空機からレーザを照射して海底の水深や地形を測定する技術である。緑色のレーザは水中に浸透するため、海底で反射した光を受信して水深を算出する。これにより、広範囲の海底地形を効率的に把握できる。",
    "image": "./svg/term_alb.svg",
    "needsDiagram": true,
    "diagramPrompt": "Airborne LiDAR Bathymetry (ALB) schematic: aircraft emitting green laser penetrating water surface to seabed and infrared laser reflecting off water surface"
  },
  {
    "id": "term_vrs",
    "term": "VRS",
    "aliases": [],
    "count": 2,
    "text": "VRSとは、仮想基準局のことで、広域の衛星測位補正データを観測者の概略位置に当てはめて計算される仮想的な基準点のことである。実在しないこの点を基準として、広範囲で高精度な位置特定を行う技術に用いられる。",
    "image": "",
    "needsDiagram": false,
    "diagramPrompt": ""
  },
  {
    "id": "term_utm",
    "term": "UTM",
    "aliases": [
      "ユニバーサル横メルカトル"
    ],
    "count": 2,
    "text": "UTMは、地球を経度6度ごとに60のゾーンに分割し、各ゾーンに対して横メルカトル投影を適用する地図投影法である。位置の歪みを小さく保てるため、国際的な座標系や軍事分野で広く用いられている。",
    "image": "./svg/term_utm.svg",
    "needsDiagram": true,
    "diagramPrompt": "Universal Transverse Mercator (UTM) projection diagram: Earth globe wrapped in transverse cylinder divided into 6-degree longitude zones"
  }
];
})();
