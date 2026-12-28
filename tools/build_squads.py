"""Builds squads.json for the Seven Wins game.

Usage:
  git clone https://github.com/jfjelstul/worldcup
  git clone https://github.com/mominullptr/FIFA-World-Cup-2026-Dataset
  git clone https://github.com/openfootball/worldcup.json
  git clone https://github.com/SpoicyCurri/ballon-d-ata
  python3 tools/build_squads.py worldcup/data-csv FIFA-World-Cup-2026-Dataset/data/csv worldcup.json/2026 ballon-d-ata/data

Sources: 1970 to 2022 is the Fjelstul World Cup Database, (c) 2023 Joshua C. Fjelstul, Ph.D., CC BY-SA 4.0.
2026 is the FIFA World Cup 2026 Dataset by mominullptr (CC0), with shirt numbers from openfootball (CC0).
The build stops if those two disagree on a 2026 score or a starting eleven.
Career honours are the Ballon d'Or rankings 1956 to 2025 from ballon-d-ata by SpoicyCurri (MIT, taken from Wikipedia) and
the South American Footballer of the Year (tools/south_america.csv, from Wikipedia, winners checked against rsssf.org).
squads.json is adapted from them and carries the CC BY-SA 4.0 license. The ratings are ours. rate() works out what a
player and team did at one World Cup. star() then keeps the famous names strong even in a poor one.
"""
import collections, csv, json, math, pathlib, re, sys, unicodedata

SRC, NEW, OPEN, HONOURS = map(pathlib.Path, sys.argv[1:5])
OUT = pathlib.Path(__file__).resolve().parent.parent / 'squads.json'
FIRST = 1970  # line-ups are only recorded from this tournament on


def rows(name):
    with open(SRC / f'{name}.csv', encoding='utf-8') as f:
        return [r for r in csv.DictReader(f) if "Women's" not in r['tournament_name']]


year = lambda r: int(r['tournament_name'][:4])
# Letters used by the app. D, M and F mean the source gives only a line, not a place in it.
POS = dict(GK='G', DF='D', CB='C', SW='C', RB='R', RWB='R', LB='L', LWB='L', MF='M', CM='c', DM='c', AM='a',
           LM='l', RM='r', LW='w', LF='w', RW='x', RF='x', FW='F', CF='s', SS='s')
STAGE = {'group stage': 70, 'round of 32': 72, 'second group stage': 76, 'round of 16': 74, 'quarter-final': 77, 'quarter-finals': 77,
         'semi-final': 80, 'semi-finals': 80, 'third-place match': 80, 'final': 82}
AWARD = {'Golden Ball': 8, 'Silver Ball': 6, 'Bronze Ball': 5, 'Golden Boot': 4, 'Silver Boot': 3, 'Bronze Boot': 2,
         'Golden Glove': 5, 'Best Young Player': 3}

games = collections.defaultdict(list)
for r in rows('team_appearances'):
    games[year(r), r['team_name']].append(r)
conceded = {(r['match_id'], r['team_name']): int(r['goals_against']) for g in games.values() for r in g}

goals, career_goals = collections.Counter(), collections.Counter()
for r in rows('goals'):
    if r['own_goal'] == '0':
        goals[year(r), r['player_id']] += 1
        career_goals[r['player_id']] += 1
awards = collections.Counter()
for r in rows('award_winners'):
    awards[year(r), r['player_id']] += AWARD.get(r['award_name'], 0)

def words(s):
    """A name as plain a-z words, so that two spellings of it can be compared."""
    s = s.lower().translate(str.maketrans({'ø': 'o', 'ı': 'i', 'ł': 'l', 'đ': 'd', 'ð': 'd', 'æ': 'ae', 'ß': 'ss', '-': ' '}))
    return set(re.sub('[^a-z ]', '', unicodedata.normalize('NFKD', s)).split())


TEAM_2026 = {'Czechia': 'Czech Republic', 'USA': 'United States', 'Türkiye': 'Turkey', "Côte d'Ivoire": 'Ivory Coast',
             'IR Iran': 'Iran', 'Cabo Verde': 'Cape Verde', 'Congo DR': 'DR Congo'}
# Same birthday and a shared name, but a different person; and the reverse.
NOT_SAME, SAME = {'Quinten Timber'}, {'Pedro Miguel': 'Ró-Ró'}
# Called up after openfootball's squad lists were written; numbers from the match reports.
LATE = {'Arjan Malić': 24, 'Trevoh Chalobah': 12, 'Ruslanbek Jiyanov': 10, 'Garven Metusala': 14, 'Shūto Machino': 6,
        'Amine Sbaï': 17, 'Marwane Saâdane': 5, 'Logan Rogerson': 7}
AWARDS_2026 = {'Rodri': ['Golden Ball'], 'Lionel Messi': ['Silver Ball', 'Silver Boot'],
               'Kylian Mbappé': ['Bronze Ball', 'Golden Boot'], 'Jude Bellingham': ['Bronze Boot'],
               'Unai Simón': ['Golden Glove'], 'Pau Cubarsí': ['Best Young Player']}


def add_2026():
    """Adds the 2026 tournament in the same shape as the older ones."""
    def read(name):
        with open(NEW / f'{name}.csv', encoding='utf-8') as f:
            return list(csv.DictReader(f))

    teams = {r['team_id']: r for r in read('teams')}
    name = lambda tid: TEAM_2026.get(teams[tid]['team_name'], teams[tid]['team_name'])
    code = {r['fifa_code']: name(r['team_id']) for r in teams.values()}
    stage = {r['stage_id']: r['stage_name'].lower() for r in read('tournament_stages')}
    squad = {code[s['fifa_code']]: s['players'] for s in json.loads((OPEN / 'worldcup.squads.json').read_text('utf-8'))}
    checks = json.loads((OPEN / 'worldcup-full.json').read_text('utf-8'))['matches']
    lineups, players = read('match_lineups'), {r['player_id']: r for r in read('squads_and_players')}

    # matches
    results = {}
    for m in read('matches'):
        h, a, x, y = name(m['home_team_id']), name(m['away_team_id']), int(m['home_score']), int(m['away_score'])
        p = int(m['home_penalty_score'] or 0) - int(m['away_penalty_score'] or 0)
        for t, f, g, d in (h, x, y, p), (a, y, x, -p):
            games[2026, t].append({'match_id': m['match_id'], 'team_name': t, 'stage_name': stage[m['stage_id']],
                                   'win': str(int((f - g or d) > 0)), 'goal_differential': f - g})
            conceded[m['match_id'], t] = g
        results[frozenset((h, a)), m['stage_id'] == '1'] = m['match_id'], h, x, y

    # the two sources must agree
    elevens = collections.defaultdict(list)
    for l in lineups:
        if l['is_starting_xi'] == '1':
            elevens[l['match_id'], name(l['team_id'])].append(words(players[l['player_id']]['player_name']))
    family = collections.defaultdict(list)  # openfootball writes family names in capitals
    for m in checks:
        two = [TEAM_2026.get(m[k], m[k]) for k in ('team1', 'team2')]
        mid, h, x, y = results[frozenset(two), m['round'].startswith('First')]
        assert (m['score'].get('et') or m['score']['ft']) == ([x, y] if h == two[0] else [y, x]), (two, 'score')
        for t, side in zip(two, m['lineup']):
            for q in side['starter'] + side['bench']:
                family[t].append(q['name'])
            other = [q['name'] for q in side['starter'] if not any(words(q['name']) & w for w in elevens[mid, t])]
            assert len(elevens[mid, t]) == 11 and not set(other) - {'FERAS ALBRIKAN', 'MOUSA ALTAMARI'}, (t, other)

    # people who also played at an earlier World Cup keep their id
    born, known = collections.defaultdict(list), {}
    with open(SRC / 'players.csv', encoding='utf-8') as f:
        for r in csv.DictReader(f):
            if r['female'] == '0':
                born[r['birth_date']].append(r)
    names = {}
    for p in players.values():
        n, t = p['player_name'], name(p['team_id'])
        old = [r for r in born[p['date_of_birth']] if n not in NOT_SAME and
               (words(n) & words(r['family_name'] + ' ' + r['given_name']) or SAME.get(n) == r['family_name'])]
        assert len(old) < 2, (n, old)
        known[p['player_id']] = old[0]['player_id'] if old else '2026-' + p['player_id']
        if old:
            names[p['player_id']] = old[0]['family_name'], old[0]['given_name']
            continue
        w = n.split()
        caps = max(family[t], key=lambda q: len(words(q) & words(n)))
        big = set().union(*(words(q) for q in caps.split() if q.isupper()))
        k = next((i for i in range(len(w)) if words(w[i]) and words(w[i]) <= big), None) if words(caps) & words(n) else None
        k = len(w) - 1 if k is None else k
        if not k and len(w) > 1 and t != 'South Korea':  # the whole name was in capitals; only Korean names start with the family
            k = 1
        names[p['player_id']] = ' '.join(w[k:]), ' '.join(w[:k])

    found, appeared = set(), collections.Counter(l['player_id'] for l in lineups if int(l['minutes_played']))
    for p in players.values():
        t = name(p['team_id'])
        same = [q for q in squad[t] if q['date_of_birth'] == p['date_of_birth'] and words(q['name']) & words(p['player_name'])] or \
               [q for q in squad[t] if words(q['name']) == words(p['player_name'])] or \
               [q for q in squad[t] if q['date_of_birth'] == p['date_of_birth']]
        same.sort(key=lambda q: len(words(q['name']) ^ words(p['player_name'])))
        p['shirt'] = LATE.get(p['player_name']) or (same[0]['number'] if same else 0)
        assert p['shirt'] or not appeared[p['player_id']], p['player_name']
        tournaments[known[p['player_id']]] += 1
        for a in AWARDS_2026.get(p['player_name'], ()):
            awards[2026, known[p['player_id']]] += AWARD[a]
            found.add(a)
    assert len(found) == 8, found
    for e in read('match_events'):
        if e['event_type'] == 'Goal':
            goals[2026, known[e['player_id']]] += 1
            career_goals[known[e['player_id']]] += 1
    line = {'GK': 'GK', 'DEF': 'DF', 'MID': 'MF', 'FWD': 'FW'}
    for l in lineups:
        if int(l['minutes_played']) or l['is_starting_xi'] == '1':
            pid, (fam, giv) = known[l['player_id']], names[l['player_id']]
            pos = line[l['tactical_position']]
            apps[2026, name(l['team_id']), pid].append({
                'match_id': l['match_id'], 'starter': l['is_starting_xi'], 'position_code': pos, 'family_name': fam,
                'given_name': giv, 'shirt_number': players[l['player_id']]['shirt']})
            career[pid] += 1
            spots[pid][POS[pos]] += 1


apps, career, spots = collections.defaultdict(list), collections.Counter(), collections.defaultdict(collections.Counter)
for r in rows('player_appearances'):
    if year(r) < FIRST or not r['position_code'].strip() or r['position_code'] not in POS:
        continue
    apps[year(r), r['team_name'], r['player_id']].append(r)
    career[r['player_id']] += 1
    spots[r['player_id']][POS[r['position_code']]] += 1
tournaments = collections.Counter(r['player_id'] for r in rows('squads'))
to_2022 = career.copy(), tournaments.copy(), career_goals.copy()
add_2026()
to_2026 = career, tournaments, career_goals


def team_rating(key):
    g = games[key]
    best = max(STAGE[r['stage_name']] for r in g)
    if any(r['stage_name'] == 'final' and r['win'] == '1' for r in g):
        best = 84
    return best + max(-4, min(4, 1.5 * sum(int(r['goal_differential']) for r in g) / len(g)))


def places(pid, own):
    """Where a player can line up. Old line-ups say only 'defender', so use a known place from another year if there is one."""
    total = sum(own.values())
    p = {k for k, n in own.items() if n / total >= .2}
    if p & set('DMF'):
        known = {k for k, n in spots[pid].items() if k not in 'DMFG'}
        line = {'D': 'CRL', 'M': 'calr', 'F': 'swx'}
        for k in p & set('DMF'):
            if known & set(line[k]):
                p = (p - {k}) | (known & set(line[k]))
    return p


def rate(key, pid, mine, p, record):
    """record: World Cup matches, tournaments and goals per player, as (career, tournaments, career_goals)."""
    career, tournaments, career_goals = record
    team = len(games[key])
    starts = sum(r['starter'] == '1' for r in mine)
    x = team_rating(key) + 8 * (starts / team - .5)              # the team's run, and the part played in it
    x += min(5, .35 * max(0, career[pid] - 3)) + max(0, tournaments[pid] - 2)  # World Cup experience
    n = goals[key[0], pid]
    back = p <= set('GDCRL')
    x += min(9, (2.8 if back else 2.2) * n ** .85) + min(3, .3 * (career_goals[pid] - n))
    if back:
        clean = sum(conceded[r['match_id'], key[1]] == 0 for r in mine if r['starter'] == '1')
        x += 4 * clean / team
    x += min(10, awards[key[0], pid])
    if x > 86:
        x = 86 + 13 * (1 - math.exp((86 - x) / 15))  # great tournaments level off below 99
    return round(max(58, x))



# Countries that share players under another name, and names the two sources spell differently.
NATION = {'West Germany': 'Germany', 'Soviet Union': 'Russia', 'Ukraine': 'Russia', 'SFR Yugoslavia': 'Yugoslavia',
          'FR Yugoslavia': 'Yugoslavia', 'Serbia and Montenegro': 'Yugoslavia', 'Serbia': 'Yugoslavia', 'Croatia': 'Yugoslavia',
          'Slovenia': 'Yugoslavia', 'Bosnia and Herzegovina': 'Yugoslavia', 'Czech Republic': 'Czechoslovakia',
          'Slovakia': 'Czechoslovakia', 'Ireland': 'Republic of Ireland'}
# Same name, two players: which one the award went to.
WHOSE = {'Luis Suárez': 'Uruguay', 'Carlos Sánchez': 'Uruguay', 'Pedro': 'Brazil'}
ALIAS = json.loads((pathlib.Path(__file__).parent / 'star_names.json').read_text('utf-8'))
honours = collections.defaultdict(list)  # player id: [(year, how much it counts)]


def add_honours():
    """Finds each honoured player in the squads by name and country."""
    people = collections.defaultdict(set)
    for (y, team, pid), mine in apps.items():
        full = words(mine[0]['family_name'] + ' ' + mine[0]['given_name'].replace('not applicable', ''))
        people[frozenset(full)].add((pid, NATION.get(team, team), y))

    def add(player, nation, when, worth):
        name = ALIAS.get(player, player)
        near = {pid for pid, t, y in people[frozenset(words(name))] if abs(y - when) <= 16 and (not nation or t == NATION.get(nation, nation))}
        if len(near) == 1:
            honours[near.pop()].append((when, worth))
        elif near and not nation and player in WHOSE:
            add(player, WHOSE[player], when, worth)
        elif near:
            print('Two players could be', player, when)

    with open(HONOURS / 'ballon_dor_all_years.csv', encoding='utf-8') as f:
        for r in csv.DictReader(f):
            k = float(r['rank'] or 30)
            add(r['player'], r['nationality'], int(r['year']),
                next(w for top, w in ((1, 1), (2, .8), (3, .7), (5, .55), (10, .4), (20, .22), (99, .12)) if k <= top))
    with open(pathlib.Path(__file__).parent / 'south_america.csv', encoding='utf-8') as f:
        for r in csv.DictReader(f):  # until 1994 the Ballon d'Or was for Europeans only, so this counts for more
            add(r['player'], '', int(r['year']), {1: .8, 2: .5, 3: .4}[int(r['rank'])] * (1 if int(r['year']) < 1995 else .4))


def star(pid, when, own):
    """The least a player gets that year: career honours near it, or a great World Cup of theirs in another year."""
    s = sum(w * max(.1, min(1, 1 - (abs(y - when) - 3) / 10)) for y, w in honours[pid])
    least = 80 + 16 * (1 - math.exp(-s / 1.2)) if s else 0
    for y, r in own.items():
        if r >= 90:
            least = max(least, r - 4 - .8 * abs(y - when))
    return round(max(own[when], least))


add_honours()
ids, squads = {}, []
for key in sorted(games):
    if key[0] < FIRST:
        continue
    players, final = [], {}
    for (y, team, pid), mine in apps.items():
        if (y, team) != key:
            continue
        p = places(pid, collections.Counter(POS[r['position_code']] for r in mine))
        family, given = mine[0]['family_name'], mine[0]['given_name']
        if given == 'not applicable':
            given = ''
        shirt = int(mine[0]['shirt_number'] or 0)
        players.append([ids.setdefault(pid, len(ids)), family, given, shirt, ''.join(sorted(p)), rate(key, pid, mine, p, to_2026)])
        if key[0] < 2026:  # playing in 2026 does not change how good someone was before it
            final[players[-1][0]] = rate(key, pid, mine, p, to_2022)
    # Saved teams point into this order, so it must not change: with the 2026 record included, and 97 and up as equal.
    players.sort(key=lambda a: -min(97, a[5]))
    for a in players:
        a[5] = final.get(a[0], a[5])
    squads.append([key[1], key[0], players])

own = collections.defaultdict(dict)
number = {n: pid for pid, n in ids.items()}
for _, y, players in squads:
    for a in players:
        own[a[0]][y] = a[5]
for _, y, players in squads:
    for a in players:
        a[5] = star(number[a[0]], y, own[a[0]])

OUT.write_text(json.dumps({'source': 'Adapted from the Fjelstul World Cup Database (1970 to 2022), (c) 2023 Joshua C. Fjelstul, Ph.D., '
                           'https://www.github.com/jfjelstul/worldcup, CC BY-SA 4.0. 2026: FIFA World Cup 2026 Dataset by '
                           'mominullptr and openfootball, both CC0. Career honours from Wikipedia, CC BY-SA 4.0. Changed: reduced to men\'s squads from 1970, joined '
                           'together, with ratings added.', 'squads': squads},
                          ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(len(squads), 'squads,', sum(len(s[2]) for s in squads), 'players,', OUT.stat().st_size, 'bytes')
