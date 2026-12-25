export function overview({base, titles, sections, decks, lectureURL, recallURL, label, svg}) {
  const descriptions = [
    'Summarize spread and spot outliers.', 'Count outcomes and update probabilities.',
    'Model counts, waiting times and successes.', 'Find probabilities from densities.',
    'Work with two random variables at once.', 'Estimate parameters and use the CLT.',
    'Quantify uncertainty around an estimate.', 'Test a claim and interpret the P-value.',
    'Compare groups or paired observations.', 'Fit a line and assess its accuracy.',
    'Compare several group means with an F-test.',
  ];
  const sketches = [
    'M9 29H61 M9 20V38 M61 20V38 M22 29V15H48V43H22V29 M35 15V43 M68 29h1',
    'M9 28H22L39 12H53L66 5 M53 12L66 19 M22 28L39 44H53L66 37 M53 44L66 51',
    'M8 48H66 M16 48V33H25V48 M32 48V17H41V48 M48 48V27H57V48',
    'M7 48H67 M8 47Q17 46 23 32Q34 3 44 27T67 47',
    'M10 9V48H66 M10 48L55 15H10Z M55 15V48',
    'M7 48H67 M7 47Q17 46 25 36T47 36T67 47 M20 47Q28 47 31 25T39 25Q42 47 52 47',
    'M8 42H66 M17 30H57 M17 24V36 M37 25V35 M57 24V36',
    'M7 47H67 M8 46Q20 45 27 25T47 25Q54 45 67 46 M54 36V47 M57 42L61 47',
    'M7 48H67 M6 47Q16 46 22 29T38 29Q44 46 55 47 M20 47Q30 46 36 29T52 29Q58 46 68 47',
    'M8 8V49H68 M12 44L68 12 M17 38h1 M26 39h1 M33 29h1 M42 32h1 M53 16h1 M61 19h1',
    'M8 49H68 M18 16h1 M18 25h1 M18 32h1 M36 29h1 M36 34h1 M36 42h1 M54 12h1 M54 19h1 M54 26h1',
  ];
  const card = (url, title, note) => '<a class="stats-card" href="' + url + '"><div class="stats-card-copy"><strong>' +
    title + '</strong><span>' + note + '</span></div></a>';
  const lectures = titles.map((title, i) => {
    const lecture = i + 2;
    const ids = sections.filter((s) => s.lecture === lecture).map((s) => s.id);
    return '<a class="stats-card" href="' + lectureURL(lecture) + '"><div class="stats-drawing">' +
      svg('0 0 74 56', title, '<path d="' + sketches[i].replace(/ M(\d+) (\d+)h1/g, '') + '"/>' +
        [...sketches[i].matchAll(/ M(\d+) (\d+)h1/g)].map(([, x, y]) =>
          '<circle cx="' + x + '" cy="' + y + '" r="2.4" fill="currentColor" stroke="none"/>').join('')) +
      '</div><div class="stats-card-copy"><strong>Lecture ' + lecture + ' · ' + title + '</strong><span>' +
      descriptions[i] + '</span><span class="stats-progress"><span data-lecture-progress="' +
      ids.join(' ') + '">0 of ' + ids.length + ' done</span><progress max="' + ids.length +
      '" value="0" aria-label="Sections completed"></progress></span></div></a>';
  }).join('');
  return '<h1>Statistics</h1><p>Study the lessons, practise written solutions and review what you need for the exam.</p>' +
    '<p><a class="button primary" id="continue" href="' + lectureURL(2) + '">Start with Lecture 2</a></p>' +
    '<h2>Lectures</h2><div class="stats-grid">' + lectures + '</div>' +
    '<h2>Practise from memory</h2><div class="stats-grid">' +
    Object.entries(decks).map(([deck, count]) => card(recallURL(deck), label(deck), count + ' questions')).join('') +
    '</div><h2>Look up</h2><div class="stats-grid">' +
    card(base + 'names/', 'Names and symbols', 'English and Vietnamese reference') +
    card(base + 'calculator/', 'Calculator', 'Casio fx-580VN X key sequences') +
    card(base + 'pdf/Statistics_Revision_Guide.pdf', 'Statistics Revision Guide', '26-page PDF') + '</div>';
}

export function namesPage({titles, options, formulas, symbols, phrases, escape, equation, tex, rich}) {
  const symbolGroup = (source) => {
    let depth = 0, start = 0;
    const symbols = [];
    // Break between symbols, never inside TeX arguments or function parameters.
    for (const token of source.matchAll(/\\[a-zA-Z]+|\\.|[{}()[\],]/g)) {
      if (['{', '(', '[', '\\{'].includes(token[0])) depth++;
      else if (['}', ')', ']', '\\}'].includes(token[0])) depth--;
      else if (token[0] === ',' && !depth) {
        symbols.push(source.slice(start, token.index).trim());
        start = token.index + 1;
      }
    }
    symbols.push(source.slice(start).trim());
    return '<div class="symbol-group">' + symbols.map((symbol, i) =>
      '<span class="symbol-item">' + tex(symbol + (i < symbols.length - 1 ? ',' : '')) + '</span>').join('') + '</div>';
  };
  const row = (content) => '<li data-name-entry>' + content + '</li>';
  const list = (title, entries, id = '') => entries.length ? '<h3' + (id ? ' id="' + id + '"' : '') + '>' + title + '</h3><ul class="name-list">' +
    entries.join('') + '</ul>' : '';
  const groups = titles.map((title, index) => {
    const lecture = index + 2;
    const own = (entries) => entries.filter((item) => item.lecture === lecture);
    return '<section data-name-group="' + lecture + '"><h2>Lecture ' + lecture + ' · ' + title + '</h2>' +
      list('Formulas', own(formulas).map((item) => row('<strong>' + escape(item.name) +
        '</strong><div lang="vi">' + escape(item.vi) + '</div>' + equation(item.tex) +
        '<p lang="vi">' + escape(item.use) + '</p>')), lecture === 2 ? 'formulas' : '') +
      '<h3' + (lecture === 2 ? ' id="symbols"' : '') + '>Symbols</h3><table class="symbol-table"><thead><tr><th>Symbol</th><th>How to say it</th><th>English</th><th lang="vi">Tiếng Việt</th></tr></thead><tbody>' +
      own(symbols).map((item) => '<tr data-name-entry><td>' + symbolGroup(item.tex) + '</td><td>' +
        escape(item.say) + '</td><td>' + escape(item.en) + '</td><td lang="vi">' + rich(item.vi) + '</td></tr>').join('') + '</tbody></table>' +
      '<h3' + (lecture === 2 ? ' id="phrases"' : '') + '>Exam phrases</h3><table class="phrase-table"><thead><tr><th>English</th><th lang="vi">Tiếng Việt</th></tr></thead><tbody>' +
      own(phrases).map((item) => '<tr data-name-entry><td>' + escape(item.en) +
        '</td><td lang="vi">' + escape(item.vi) + '</td></tr>').join('') + '</tbody></table></section>';
  });
  const lookalikes = [
    [['\\sigma', 's', 'S'], 'Trong ước lượng, đề cho độ lệch chuẩn tổng thể thì dùng $\\sigma$; tính từ mẫu đã quan sát thì dùng $s$, còn $S$ là độ lệch chuẩn mẫu dạng ngẫu nhiên (trong xác suất, $S$ lại là không gian mẫu). Ví dụ, biết $\\sigma=3$ thì kiểm định trung bình dùng $z$; chỉ biết $s=3$ thì phải ước lượng sai số chuẩn và dùng $t$ khi đủ điều kiện.'],
    [['\\sigma^2', 's^2'], 'Đề hỏi phương sai tổng thể là hỏi $\\sigma^2$; $s^2$ là số tính từ mẫu để ước lượng nó. Nếu đề cho độ lệch chuẩn mẫu $s=3$, phải bình phương thành $s^2=9$ trước khi thế vào kiểm định phương sai.'],
    [['\\mu', '\\bar x', '\\bar X'], 'Giả thuyết và khoảng tin cậy nhắm tới trung bình tổng thể $\\mu$; $\\bar x$ là trung bình của mẫu đã có, còn $\\bar X$ thay đổi ngẫu nhiên giữa các mẫu. Chẳng hạn đề cho $\\bar x=52.3$ nhưng yêu cầu kiểm định $H_0:\\mu=50$, không phải kiểm định trung bình mẫu.'],
    [['p', '\\hat p', '\\text{P-value}'], 'Đề hỏi tỷ lệ tổng thể là hỏi $p$; từ 15 lỗi trong 400 sản phẩm ta tính $\\hat p=15/400$, còn P-value đo mức cực đoan của thống kê khi giả sử $H_0$ đúng. P-value không phải xác suất $H_0$ đúng, và kiểm định tỷ lệ dùng $p_0$ chứ không dùng $\\hat p$ trong sai số chuẩn.'],
    [['z', '\\Phi(z)', 'z_\\alpha'], '$z$ là giá trị đã chuẩn hóa; $\\Phi(z)$ là diện tích bên trái giá trị đó, còn $z_\\alpha$ là mốc để diện tích bên phải bằng $\\alpha$. Đề hỏi xác suất thì tính diện tích; hỏi mốc tới hạn thì tìm phân vị, ví dụ $z_{0.025}\\approx1.96$ nhưng $\\Phi(1.96)\\approx0.975$.'],
    [['\\theta', '\\hat\\theta', '\\hat\\Theta'], '$\\theta$ là tham số cố định chưa biết mà đề muốn ước lượng; $\\hat\\Theta$ là quy tắc ước lượng ngẫu nhiên, còn $\\hat\\theta$ là kết quả của quy tắc ấy trên mẫu đã quan sát. Chứng minh không chệch thì xét $E(\\hat\\Theta)=\\theta$; tính một giá trị ước lượng thì dùng dữ liệu để tìm $\\hat\\theta$.'],
    [['\\alpha', '\\beta', '1-\\beta'], '$\\alpha$ là xác suất bác bỏ khi $H_0$ đúng; $\\beta$ là xác suất không bác bỏ tại một giá trị đối cụ thể, còn công suất $1-\\beta$ là xác suất phát hiện thay đổi đó. Đề cho công suất 0.90 nghĩa là $\\beta=0.10$, không phải $\\alpha=0.10$.'],
    [['\\mathrm{SD}', '\\mathrm{SE}'], 'SD đo độ phân tán của các quan sát, còn SE đo độ biến động của một thống kê giữa các mẫu. Đề cho $s=12$ và $n=64$ rồi hỏi sai số chuẩn của trung bình thì tính $s/\\sqrt n=1.5$, không trả lời 12.'],
    [['f(x)', 'F(x)'], '$f(x)$ cho khối xác suất ở một giá trị rời rạc hoặc mật độ liên tục; $F(x)$ luôn cộng xác suất đến và gồm cả $x$. Đề hỏi tích lũy thì dùng $F$; với biến liên tục, $f(x)$ là độ cao chứ không phải xác suất tại đúng một điểm.'],
    [['P(X=x)', 'P(X\\le x)'], 'Đề nói “đúng” một giá trị thì tính $P(X=x)$; nói “không quá” thì cộng mọi giá trị đến $x$ để tính $P(X\\le x)$. Ví dụ, với biến rời rạc nhận 0, 1, 2, xác suất không quá 2 là tổng cả ba khối, không chỉ khối tại 2.'],
    [['P(X<x)', 'P(X\\le x)'], 'Với biến rời rạc, dấu $\\le$ giữ thêm khối tại $x$: $P(X<x)=F(x)-P(X=x)$; nếu đếm số nguyên thì $P(X<3)=P(X\\le2)$. Với biến liên tục, xác suất tại một điểm bằng 0 nên hai dấu cho cùng xác suất; đọc đúng loại biến trước khi đổi cận.'],
    [['\\mathrm{CI}', '\\mathrm{PI}'], 'Trong hồi quy, CI cho trung bình đáp ứng chỉ tính bất định của đường khớp; PI cho một quan sát mới còn tính nhiễu riêng của quan sát đó. Đề hỏi một vật mới thì dùng SE chứa $1+h_0$ thay vì $h_0$, nên PI rộng hơn CI tại cùng điểm khi phương sai sai số dương.'],
  ];
  return '<h1>Names and symbols</h1><div id="name-controls" class="actions" hidden>' +
    '<label for="name-search">Search <input type="search" id="name-search"></label>' +
    '<label for="name-lecture">Lecture <select id="name-lecture"><option value="">All lectures</option>' +
    options + '</select></label></div><p id="name-empty" hidden role="status">No matches.</p>' +
    '<nav class="contents" aria-label="Reference sections">' +
    '<a href="#formulas">Formulas</a><a href="#symbols">Symbols</a><a href="#look-alikes">Look-alikes</a><a href="#phrases">Phrases</a></nav>' +
    '<section id="look-alikes"><h2>Look-alikes</h2><div class="lookalike-grid">' +
    lookalikes.map(([symbols, note]) => '<article><div class="lookalike-pair">' +
      symbols.map((symbol) => tex(symbol)).join('<span> / </span>') +
      '</div><p lang="vi">' + rich(note) + '</p></article>').join('') + '</div></section>' +
    '<p>Formulas, symbols and phrases are grouped by lecture below.</p>' + groups.join('');
}

export function calculatorPage({tasks, lectureURL, rich, escape}) {
  const keys = (line) => line.split(/(\[[^\]$]+\])/g).map((part, i) =>
    i % 2 ? '<kbd>' + escape(part.slice(1, -1)) + '</kbd>' : rich(part)).join('');
  const groups = [
    ['Dữ liệu và thống kê', ['stat', 'freq', 'regression', 'anova']],
    ['Đếm và xác suất', ['count', 'pmf', 'waiting', 'hypergeo']],
    ['Phân phối', ['binomial', 'poisson', 'normal', 'inverse', 'integration']],
    ['Tính và lưu số', ['memory']],
  ];
  const screens = {
    binomial: [['x', '2'], ['N', '8'], ['p', '0.10']],
    poisson: [['x', '2'], ['λ', '1.5']],
    normal: [['Lower', '47'], ['Upper', '56'], ['σ', '3'], ['μ', '50']],
    inverse: [['Area', '0.90'], ['σ', '3'], ['μ', '50']],
  };
  return '<div lang="vi"><h1>Casio fx-580VN X</h1><p>Máy không có phân phối ' +
    rich('$t$, $\\chi^2$ hay $F$. Tra bảng để lấy các giá trị tới hạn. Khi làm bài thi, vẫn phải viết công thức, thế số và kết luận.') +
    '</p><nav class="calculator-nav" aria-label="Các nhóm thao tác">' + groups.map(([name], i) =>
      '<a href="#calculator-group-' + i + '">' + name + '</a>').join('') + '</nav>' +
    groups.map(([name, ids], i) => '<section id="calculator-group-' + i + '"><h2>' + name +
      '</h2><div class="calculator-grid">' + tasks.filter((task) => ids.includes(task.id)).map((task) =>
      '<article class="calculator-card" id="' + task.id + '"><h3>' + escape(task.title) +
      '</h3><h4>Khi nào dùng</h4><p>' + rich(task.when) + '</p><h4>Bấm máy</h4>' +
      (screens[task.id] ? '<table class="calculator-screen"><caption>Màn hình nhập ví dụ đầu tiên</caption><tbody>' +
        screens[task.id].map(([field, value]) => '<tr><th scope="row">' + field + '</th><td>' + value + '</td></tr>').join('') +
        '</tbody></table>' : '') +
      '<ol>' + task.steps.map((step) => '<li>' + keys(step) + '</li>').join('') +
      '</ol><p><strong>Kết quả trên máy</strong> ' + rich(task.expected) +
      '</p><p><strong>Ghi vào bài thi</strong> ' + rich(task.exam) +
      '</p><aside><strong>Dễ nhầm</strong> ' + rich(task.slip) +
      '</aside><a href="' + lectureURL(Number(task.section.slice(1, 3))) + '#' + task.section +
      '">Xem ví dụ ' + task.section + '</a></article>').join('') + '</div></section>').join('') + '</div>';
}
