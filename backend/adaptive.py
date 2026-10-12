from sklearn.tree import DecisionTreeClassifier


# accuracy, mistakes, time_taken, score, current_level
X = [
    [45, 10, 180, 35, 1],
    [50, 9, 160, 40, 1],
    [55, 8, 150, 45, 1],
    [60, 7, 140, 50, 1],

    [65, 6, 130, 55, 1],
    [70, 5, 120, 60, 1],
    [75, 4, 110, 65, 2],
    [80, 3, 100, 70, 2],

    [75, 4, 110, 70, 2],
    [80, 3, 100, 75, 2],
    [85, 2, 90, 80, 2],
    [88, 2, 80, 82, 2],

    [85, 2, 90, 82, 3],
    [90, 2, 80, 88, 3],
    [92, 1, 70, 92, 3],
    [95, 1, 60, 95, 3],

    [90, 2, 90, 85, 4],
    [93, 1, 80, 90, 4],
    [95, 1, 70, 94, 4],
    [98, 0, 60, 98, 4]
]

y = [
    1, 1, 1, 1,
    2, 2, 2, 2,
    2, 2, 3, 3,
    3, 3, 3, 4,
    3, 4, 4, 4
]


model = DecisionTreeClassifier(
    max_depth=4,
    random_state=42
)

model.fit(X, y)


def recommend_difficulty(
    accuracy,
    mistakes,
    time_taken,
    score,
    current_level
):

    result = model.predict([[
        accuracy,
        mistakes,
        time_taken,
        score,
        current_level
    ]])[0]

    # Change only one level at a time
    if result > current_level + 1:
        result = current_level + 1

    if result < current_level - 1:
        result = current_level - 1

    # Keep difficulty between Level 1 and 4
    return max(1, min(4, int(result)))