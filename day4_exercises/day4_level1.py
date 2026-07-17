"""Day 4 Exercises - Level 1: Basic 
 """

# Exercise 1: 1. Simple Class  Person

class person:
    def __init__(self,name,age):
        self.name = name
        self.age = age
    def introduce(self):
        print(f"hi my name is {self.name} and i am{self.age} years old.")

person = person("abebe",25)
print("The person")
person.introduce()

# Exercises 2: Reactangle class
class Rectangle:
    def __init__(self,length,width):
        self.length = length
        self.width = width
    def area(self):
        return self.length * self.width
    def perimeter(self):
        return 2 *(self.length + self.width)

rect1 = Rectangle(10,5)
rect2 = Rectangle(7,3)

print(f"Rectangle 1 -> Area: {rect1.area()}, Perimeter: {rect1.area()}")
print(f"Rectangle 2 -> Area: {rect2.area()}, Perimeter: {rect2.area()}")


# Exercise 3: Bank Account (Basic)

class Account:
    def __init__(self,owner,balance=0):
        self.owner = owner 
        self.balance = balance
    def deposit(self, amount):
        if amount > 0:
            self.balance += amount
            print(f"Deposited {amount}.new balance: {self.balance}")
        else:
            print("Deposit amount must be positive.")
    def withdraw(self, amount):
        if amount <= 0:
            print("withdrawal amount must be positive.")
        elif amount > self.balance:
            print("insufficient found.")
        else:
            self.balance -= amount
            print(f"Withdrew {amount}. New balance: {self.balance}")

print(" Basic Account") 
acc = Account("selam",1000)
acc.deposit(500)
acc.withdraw(300)
acc.withdraw(5000) 