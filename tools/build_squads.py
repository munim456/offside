"""Builds squads.json for the Seven Wins game.

Usage: git clone https://github.com/jfjelstul/worldcup && python3 tools/build_squads.py worldcup/data-csv

Source: the Fjelstul World Cup Database, (c) 2023 Joshua C. Fjelstul, Ph.D., CC BY-SA 4.0.
squads.json is adapted from it and carries the same license. The ratings are ours: they are
worked out only from what each player and team did at World Cups, by the formula in rate().
"""
import collections, csv, json, math, pathlib, sys

SRC, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).resolve().parent.parent / 'squads.json'
FIRST = 1970  # line-ups are only recorded from this tournament on


def rows(name):
    with open(SRC / f'{name}.csv', encoding='utf-8') as f:
        return [r for r in csv.DictReader(f) if "Women's" not in r['tournament_name']]


year = lambda r: int(r['tournament_name'][:4])
# Letters used by the app. D, M and F mean the source gives only a line, not a place in it.
POS = dict(GK='G', DF='D', CB='C', SW='C', RB='R', RWB='R', LB='L', LWB='L', MF='M', CM='c', DM='c', AM='a',
           LM='l', RM='r', LW='w', LF='w', RW='x', RF='x', FW='F', CF='s', SS='s')
STAGE = {'group stage': 70, 'second group stage': 76, 'round of 16': 74, 'quarter-final': 77, 'quarter-finals': 77,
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

apps, career, spots = collections.defaultdict(list), collections.Counter(), collections.defaultdict(collections.Counter)
for r in rows('player_appearances'):
    if year(r) < FIRST or not r['position_code'].strip() or r['position_code'] not in POS:
        continue
    apps[year(r), r['team_name'], r['player_id']].append(r)
    career[r['player_id']] += 1
    spots[r['player_id']][POS[r['position_code']]] += 1
tournaments = collections.Counter(r['player_id'] for r in rows('squads'))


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


def rate(key, pid, mine, p):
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


ids, squads = {}, []
for key in sorted(games):
    if key[0] < FIRST:
        continue
    players = []
    for (y, team, pid), mine in apps.items():
        if (y, team) != key:
            continue
        p = places(pid, collections.Counter(POS[r['position_code']] for r in mine))
        family, given = mine[0]['family_name'], mine[0]['given_name']
        if given == 'not applicable':
            given = ''
        shirt = int(mine[0]['shirt_number'] or 0)
        players.append([ids.setdefault(pid, len(ids)), family, given, shirt, ''.join(sorted(p)), rate(key, pid, mine, p)])
    players.sort(key=lambda a: -a[5])
    squads.append([key[1], key[0], players])

OUT.write_text(json.dumps({'source': 'Adapted from the Fjelstul World Cup Database, (c) 2023 Joshua C. Fjelstul, Ph.D., '
                           'https://www.github.com/jfjelstul/worldcup, CC BY-SA 4.0. Changed: reduced to men\'s squads '
                           'from 1970, with ratings added.', 'squads': squads},
                          ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(len(squads), 'squads,', sum(len(s[2]) for s in squads), 'players,', OUT.stat().st_size, 'bytes')
